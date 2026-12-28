/**
 * Monta em public/exemplos as lojas de exemplo que o visitante abre em página inteira.
 * As páginas saem do próprio sistema da Vitrine (inftec.vitrine), já com `npm install` e `npm run build`:
 *
 *   VITRINE=../inftec.vitrine node scripts/exemplos/gerar.mjs
 *
 * As fotos já ficam prontas em public/exemplos/fotos; os créditos estão no README.
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, get } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { LOJAS } from './lojas.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../../public/exemplos')
const VITRINE = resolve(process.env.VITRINE ?? '../inftec.vitrine')
const [CORE_PORT, SITE_PORT] = [5065, 5066]
const DOMAIN = '.exemplo.localhost'
const sharp = createRequire(join(VITRINE, 'package.json'))('sharp')

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const money = (value) => `R$ ${value.toLocaleString('pt-BR')}`
const mix = (a, b, t) => {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const to = channels(b)
  return `#${channels(a).map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

const SCREENS = { 'tela-azul': '#2f6fed', 'tela-verde': '#0f9d8a', 'tela-roxa': '#7a4fd0' }
const { cena } = await import(pathToFileURL(join(VITRINE, 'tests/fake/scenes.js')).href)
mkdirSync(join(OUT, 'fotos'), { recursive: true })
for (const [name, color] of Object.entries(SCREENS))
  for (const [size, width] of [['mini', 240], ['card', 720], ['page', 1400]]) {
    const art = cena('tela', color, 0).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width * 0.75}" `)
    await sharp(Buffer.from(art)).webp({ quality: 78 }).toFile(join(OUT, 'fotos', `${name}-${size}.webp`))
  }

for (const loja of LOJAS)
  for (const product of loja.produtos)
    product.photos = await Promise.all(
      product.fotos.map(async (id) => {
        const { width, height } = await sharp(readFileSync(join(OUT, 'fotos', `${id}-page.webp`))).metadata()
        return { id, width, height }
      }),
    )

const card = (loja, p) => ({
  id: p.code, code: p.code, name: p.name, category: p.category, summary: p.summary, reserved: false, photo: p.photos[0],
  price: p.priceAmount === null ? null : money(p.priceAmount) + (loja.porMes ? ' por mês' : ''),
})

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

/** Uma busca simples: tipo, preço e as palavras que cada produto conhece. */
function search(loja, params) {
  const categories = [...new Set(loja.produtos.map((p) => p.category))]
  const phrase = plain(params.get('q') ?? '')
  const category = params.get('f.tipo') ?? categories.find((c) => phrase.includes(plain(c))) ?? ''
  const max = Number(params.get('f.preco') ?? (phrase.match(/ate (\d+) mil/)?.[1] ?? 0) * 1000)
  const known = new Set(loja.produtos.flatMap((p) => p.palavras.split(' ').filter((word) => word.length > 3)))
  const words = params.has('w') ? params.getAll('w') : phrase.split(/\W+/).filter((word) => known.has(word))
  const items = loja.produtos.filter(
    (p) => (!category || p.category === category) && (!max || (p.priceAmount ?? Infinity) <= max) && words.every((w) => plain(p.palavras).includes(plain(w))),
  )
  const accented = { automatico: 'automático', economica: 'econômica', sabado: 'sábado', convenio: 'convênio', coracao: 'coração' }
  return {
    items: items.map((p) => card(loja, p)), total: items.length, page: 1, pageSize: 24,
    filters: [
      { key: 'tipo', label: loja.filtro, kind: 'choice', options: categories.map((value) => ({ value, label: value, count: 1 })) },
      ...(loja.precos.length
        ? [{ key: 'preco', label: loja.porMes ? 'Até por mês' : 'Preço até', kind: 'max', options: loja.precos.map((v) => ({ value: String(v), label: `Até ${money(v)}`, count: 1 })) }]
        : []),
    ],
    applied: [
      ...(category ? [{ key: 'tipo', value: category, label: category }] : []),
      ...(max ? [{ key: 'preco', value: String(max), label: `Até ${money(max)}` }] : []),
    ],
    words: words.map((word) => accented[word] ?? word), unknown: [],
  }
}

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
        ? search(loja, url.searchParams)
        : product && {
            ...card(loja, product), priceAmount: product.priceAmount, highlight: product.highlight, photos: product.photos,
            facts: Object.entries(product.facts).map(([label, value]) => ({ label, value })),
            similar: loja.produtos.filter((p) => p !== product).slice(0, 3).map((p) => card(loja, p)),
          }
  response.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
}).listen(CORE_PORT)

const vitrine = spawn('node', [join(VITRINE, 'dist/server/entry.mjs')], {
  env: { ...process.env, CORE_URL: `http://localhost:${CORE_PORT}`, PORT: String(SITE_PORT), HOST: '127.0.0.1', PHOTOS_URL: '' },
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

const decode = (href) => href.replaceAll('&amp;', '&').replaceAll('&#38;', '&')
/** O mesmo endereço, sempre escrito do mesmo jeito, para a busca do navegador encontrar a página pronta. */
const canonical = (query) => new URLSearchParams([...new URLSearchParams(query)].filter(([, v]) => v).sort(([a, x], [b, y]) => (a + x < b + y ? -1 : 1))).toString()

async function build(loja) {
  const [host, base] = [loja.slug + DOMAIN, `/exemplos/${loja.slug}`]
  const folder = join(OUT, loja.slug)
  rmSync(folder, { recursive: true, force: true })
  const searches = new Map()
  const queue = ['/', '/privacidade', ...loja.produtos.map((p) => `/produto/${p.code}`)]
  const searchPage = (query) => {
    const key = canonical(query)
    if (!key) return `${base}/index.html`
    if (!searches.has(key)) {
      searches.set(key, `${base}/busca/${searches.size + 1}.html`)
      queue.push(`/?${key}`)
    }
    return searches.get(key)
  }
  const fileOf = (path) => (path === '/' ? `${base}/index.html` : path.startsWith('/?') ? searchPage(path.slice(2)) : `${base}${path}.html`)
  for (const type of ['', ...new Set(loja.produtos.map((p) => p.category))])
    for (const max of ['', ...loja.precos]) searchPage(new URLSearchParams({ 'f.tipo': type, 'f.preco': max }).toString())

  const pages = []
  while (queue.length) {
    const path = queue.shift()
    let html = await read(host, path)
    html = html
      .replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '')
      .replace(/<script type="speculationrules">.*?<\/script>/gs, '')
      .replace(/<link rel="canonical"[^>]*>|<meta property="og:[^>]*>|<meta name="robots"[^>]*>/g, '')
      .replaceAll('/_astro/', '/exemplos/_astro/')
      .replace(/\/foto\/[^/"\s]+\/([^/"\s]+)\/(mini|card|page)\.webp/g, '/exemplos/fotos/$1-$2.webp')
      .replace(/href="(https:\/\/wa\.me\/|tel:)[^"]*"( target="_blank")?( rel="noopener")?/g, 'href="#contato" data-exemplo-contato')
      .replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (whole, link, hash = '') => (link.startsWith('/exemplos/') ? whole : `href="${fileOf(decode(link))}${hash}"`))
      .replace('</head>', '<meta name="robots" content="noindex"><link rel="stylesheet" href="/exemplos/exemplo.css"></head>')
      .replace('</body>', `<script src="${base}/buscas.js"></script><script src="/exemplos/exemplo.js"></script></body>`)
    pages.push([fileOf(path), html])
  }
  for (const [file, html] of pages) {
    const target = join(OUT, file.replace('/exemplos/', ''))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, html)
  }
  writeFileSync(
    join(folder, 'buscas.js'),
    `window.EXEMPLO = ${JSON.stringify({
      nome: loja.nome, inicio: `${base}/index.html`, buscas: Object.fromEntries(searches), tipos: [...new Set(loja.produtos.map((p) => p.category))], precos: loja.precos,
    })}\n`,
  )
  console.log(`${loja.nome}: ${pages.length} páginas`)
}

try {
  await ready()
  rmSync(join(OUT, '_astro'), { recursive: true, force: true })
  cpSync(join(VITRINE, 'dist/client/_astro'), join(OUT, '_astro'), { recursive: true })
  for (const loja of LOJAS) await build(loja)
  for (const file of ['exemplo.css', 'exemplo.js']) if (!existsSync(join(OUT, file))) throw new Error(`Falta ${file}`)
} finally {
  vitrine.kill()
  core.close()
}
