/**
 * Monta em public/exemplos as lojas de exemplo que o visitante abre em página inteira.
 * As páginas saem do próprio sistema da Vitrine (inftec.vitrine), já com `npm install` e `npm run build`:
 *
 *   VITRINE=../inftec.vitrine node scripts/exemplos/gerar.mjs
 *
 * As fotos já ficam prontas em public/exemplos/fotos; os créditos estão no README.
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, get } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { cartao, dadosDe, pesquisar } from './catalogo.mjs'
import { adaptar } from './enderecos.mjs'
import { LOJAS } from './lojas.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../../public/exemplos')
const VITRINE = resolve(process.env.VITRINE ?? '../inftec.vitrine')
const [CORE_PORT, SITE_PORT] = [5065, 5066]
const DOMAIN = '.exemplo.localhost'
const sharp = createRequire(join(VITRINE, 'package.json'))('sharp')

const mix = (a, b, t) => {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const to = channels(b)
  return `#${channels(a).map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/** As mesmas cores do inftec-core (SiteLook.cs): principal, destaque e fundo. */
const PALETAS = {
  cobalto: ['#2443e6', '#ffd34e', '#eef1ff'], esmeralda: ['#006b4f', '#c9f26b', '#eaf5ef'], terracota: ['#bd4420', '#ffc9a3', '#fbf0e8'],
  rubi: ['#ad1440', '#ffb9c9', '#fcf0f2'], petroleo: ['#0a5563', '#ffb79f', '#e8f3f4'], 'meia-noite': ['#1c2454', '#93b6ff', '#eef1f9'],
  lima: ['#1b1c1f', '#d4f53c', '#f2f3ee'], pista: ['#151517', '#ff4433', '#f4f2f1'], laranja: ['#17191d', '#ff7f1f', '#f5f3f0'],
  lavanda: ['#5638cf', '#d9ccff', '#f3f0fd'], rose: ['#8a3355', '#f7b9c6', '#faedf0'], ceu: ['#0a63d1', '#b5dcff', '#eaf4ff'],
}
const ESTILOS = { classic: 'Galeria', modern: 'Showroom', elegant: 'Revista' }
for (const loja of LOJAS) {
  const [estilo, paleta] = loja.modelo.split('.')
  Object.assign(loja, { style: estilo, cores: PALETAS[paleta] })
}

for (const loja of LOJAS)
  for (const product of loja.produtos)
    product.photos = await Promise.all(
      product.fotos.map(async (id) => {
        const { width, height } = await sharp(readFileSync(join(OUT, 'fotos', `${id}-page.webp`))).metadata()
        return { id, width, height }
      }),
    )

const siteOf = (loja, host) => ({
  host, companyName: loja.empresa, headline: loja.titulo, presentation: loja.texto, segment: loja.segment,
  showsStock: ['real_estate', 'automobile_sales', 'motorcycle_sales'].includes(loja.segment),
  itemLabel: loja.item[0], itemsLabel: loja.item[1], contactLabel: loja.contato, noPriceLabel: loja.semPreco ?? '', steps: [], style: loja.style,
  colors: {
    main: loja.cores[0], mainDark: mix(loja.cores[0], '#000000', 0.35), accent: loja.cores[1], onAccent: '#16181b',
    background: loja.cores[2], line: mix(loja.cores[0], loja.cores[2], 0.84),
  },
  whatsApp: '5511955550142', phone: '(11) 5555-0142', streetAddress: 'Rua das Palmeiras, 210, São Paulo',
  openingHours: 'Segunda a sexta, das 9h às 18h\nSábado, das 9h às 13h', professional: loja.responsavel ?? null, logoId: null,
  productCount: loja.produtos.length, searchExamples: loja.buscas, isPublished: true,
})

const core = createServer((request, response) => {
  const url = new URL(request.url, 'http://core')
  const [host, kind, ...rest] = url.pathname.replace('/public/storefront/sites/', '').split('/').map(decodeURIComponent)
  const loja = LOJAS.find(({ slug }) => slug + DOMAIN === host)
  const product = loja?.produtos.find((p) => p.code === rest.join('/'))
  const body = !loja
    ? null
    : !kind
      ? siteOf(loja, host)
      : kind === 'products' && rest.length === 0
        ? pesquisar(loja, { order: url.searchParams.get('order') ?? undefined })
        : product && {
            ...cartao(loja, product), priceAmount: product.priceAmount, highlight: product.highlight, photos: product.photos,
            facts: dadosDe(loja, product),
            similar: loja.produtos.filter((p) => p !== product).slice(0, 3).map((p) => cartao(loja, p)),
          }
  response.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
}).listen(CORE_PORT)

const vitrine = spawn('node', [join(VITRINE, 'dist/server/entry.mjs')], {
  env: { ...process.env, CORE_URL: `http://localhost:${CORE_PORT}`, PORT: String(SITE_PORT), HOST: '127.0.0.1', PHOTOS_URL: '', ACCOUNT_URL: 'https://salefast.exemplo' },
  stdio: ['ignore', 'ignore', 'inherit'],
})

const read = (host, path) =>
  new Promise((done, fail) => {
    get({ host: '127.0.0.1', port: SITE_PORT, path, headers: { host } }, (response) => {
      let text = ''
      response.setEncoding('utf8').on('data', (part) => (text += part)).on('end', () => (response.statusCode === 200 ? done(text) : fail(new Error(`${response.statusCode} em ${host}${path}`))))
    }).on('error', fail)
  })
async function ready() {
  for (let i = 0; i < 50; i++) {
    try {
      return await read(LOJAS[0].slug + DOMAIN, '/')
    } catch {
      await new Promise((wait) => setTimeout(wait, 200))
    }
  }
  throw new Error('A Vitrine não subiu.')
}

/**
 * O catálogo e as peças da Vitrine em um arquivo só, para os filtros funcionarem sem servidor. São duas passadas: o Astro só entrega
 * os componentes prontos para um servidor, e depois tudo vira um arquivo de navegador.
 */
async function pack() {
  const from = (path) => import(pathToFileURL(join(VITRINE, 'node_modules', path)).href)
  const [{ getViteConfig }, { build: bundle }] = [await from('astro/dist/config/index.js'), await from('vite/dist/node/index.js')]
  const config = await getViteConfig({}, { root: VITRINE, logLevel: 'error' })({ mode: 'production', command: 'build' })
  const out = join(tmpdir(), 'exemplos-busca')
  const locals = {
    name: 'dados-da-loja', enforce: 'pre',
    transform: (code, id) => (id.endsWith('.astro') ? code.replaceAll('Astro.locals', 'globalThis.EXEMPLO.locals') : null),
  }
  await bundle({
    ...config, configFile: false, root: VITRINE, logLevel: 'error', plugins: [locals, ...config.plugins],
    resolve: { ...config.resolve, alias: [
      { find: /^vitrine\//, replacement: `${VITRINE}/src/` },
      { find: /^astro-render$/, replacement: join(VITRINE, 'node_modules/@astrojs/runtime/dist/render.js') },
    ] },
    ssr: { target: 'webworker', noExternal: true },
    build: { ssr: join(HERE, 'navegador.js'), outDir: out, emptyOutDir: true, copyPublicDir: false },
  })
  await bundle({
    configFile: false, root: out, logLevel: 'error', define: { 'process.env': '{}' },
    build: { outDir: OUT, emptyOutDir: false, copyPublicDir: false, lib: { entry: join(out, 'navegador.js'), formats: ['iife'], name: 'Busca', fileName: () => 'busca.js' } },
  })
  console.log(`busca.js: ${Math.round(statSync(join(OUT, 'busca.js')).size / 1024)} KB`)
}

async function build(loja) {
  const [host, base] = [loja.slug + DOMAIN, `/exemplos/${loja.slug}`]
  const folder = join(OUT, loja.slug)
  rmSync(folder, { recursive: true, force: true })
  // A página de busca sai com todos os produtos; a lista certa entra no navegador, pelo que está no endereço.
  const pages = { index: '/', busca: '/?order=lowest', privacidade: '/privacidade' }
  for (const { code } of loja.produtos) pages[`produto/${code}`] = `/produto/${code}`
  for (const [name, path] of Object.entries(pages)) {
    const scripts = ['modelos.js', 'exemplo.js', ...(name === 'index' || name === 'busca' ? [`${loja.slug}/loja.js`, 'busca.js'] : [])]
    const html = adaptar(
      base,
      (await read(host, path))
        .replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '')
        .replace(/<script type="speculationrules">.*?<\/script>/gs, '')
        .replace(/<link rel="canonical"[^>]*>|<meta property="og:[^>]*>|<meta name="robots"[^>]*>/g, '')
        .replaceAll('/_astro/', '/exemplos/_astro/'),
    )
      .replace('</head>', '<meta name="robots" content="noindex"><link rel="stylesheet" href="/exemplos/exemplo.css"></head>')
      .replace('<body', `<body data-exemplo="${loja.nome}" data-loja="${loja.slug}"`)
      .replace('</body>', `${scripts.map((file) => `<script src="/exemplos/${file}"></script>`).join('')}</body>`)
    const target = join(folder, `${name}.html`)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, html)
  }
  const { segment, campos, produtos } = loja
  writeFileSync(join(folder, 'loja.js'), `window.EXEMPLO = ${JSON.stringify({ base, loja: { segment, campos, produtos }, locals: { site: siteOf(loja, host), photoBase: '' } })}\n`)
  console.log(`${loja.nome}: ${Object.keys(pages).length} páginas`)
}

try {
  await ready()
  rmSync(join(OUT, '_astro'), { recursive: true, force: true })
  cpSync(join(VITRINE, 'dist/client/_astro'), join(OUT, '_astro'), { recursive: true })
  for (const loja of LOJAS) await build(loja)
  await pack()
  // Os negócios e os modelos em ordem: a página da Vitrine e a barra das lojas de exemplo usam a mesma lista.
  const negocios = [...new Set(LOJAS.map(({ segment }) => segment))].map((segment) => {
    const lojas = LOJAS.filter((loja) => loja.segment === segment)
    return { segment, nome: lojas[0].nome, modelos: lojas.map(({ slug, modelo, empresa }) => ({ slug, modelo, estilo: ESTILOS[modelo.split('.')[0]], empresa })) }
  })
  writeFileSync(resolve(HERE, '../../src/features/vitrine/modelos.json'), `${JSON.stringify(negocios, null, 2)}\n`)
  writeFileSync(join(OUT, 'modelos.js'), `window.EXEMPLO_MODELOS = ${JSON.stringify(negocios)}\n`)
  for (const file of ['exemplo.css', 'exemplo.js']) if (!existsSync(join(OUT, file))) throw new Error(`Falta ${file}`)
} finally {
  vitrine.kill()
  core.close()
}
