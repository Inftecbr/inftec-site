/**
 * A busca das lojas de exemplo, sem servidor: o catálogo responde e a própria Vitrine desenha a lista e o painel de filtros.
 * Vira public/exemplos/busca.js pelo gerar.mjs.
 */
import { createRenderer } from 'astro-render'
import Results from 'vitrine/components/Results.astro'
import { isSearching, readSearch } from 'vitrine/core/search'
import { pesquisar } from './catalogo.mjs'
import { adaptar, enderecoLocal } from './enderecos.mjs'

const { base, loja } = window.EXEMPLO
const vitrine = createRenderer()
const daLoja = (url) => url.origin === location.origin && [`${base}/index.html`, `${base}/busca.html`].includes(url.pathname)

async function desenhar(params) {
  const search = readSearch(params)
  const searching = isSearching(search)
  const html = await vitrine.renderToString(Results, { props: { list: pesquisar(loja, search), search, searching }, partial: true })
  return adaptar(base, html)
}

// A página troca a lista do mesmo jeito que no site de verdade; só a resposta vem daqui, e não de um servidor.
const buscar = window.fetch.bind(window)
window.fetch = async (endereco, opcoes) => {
  const url = new URL(enderecoLocal(base, String(endereco?.url ?? endereco).replace(location.origin, '')), location.href)
  if (!daLoja(url)) return buscar(endereco, opcoes)
  const corpo = `<!doctype html><title>${document.title}</title>${await desenhar(url.searchParams)}`
  return new Response(corpo, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
const guardar = history.pushState.bind(history)
history.pushState = (estado, titulo, endereco) => guardar(estado, titulo, enderecoLocal(base, String(endereco).replace(location.origin, '')))

document.addEventListener(
  'submit',
  (event) => {
    if (event.target.matches('dialog form')) return
    event.preventDefault()
    const params = new URLSearchParams([...new FormData(event.target)].filter(([, valor]) => valor !== ''))
    location.href = enderecoLocal(base, `/${params.size ? `?${params}` : ''}#resultado`)
  },
  true,
)

// Quem abre um endereço com busca pronta recebe a página de busca vazia e a lista entra aqui.
const lista = document.querySelector('[data-results]')
if (lista && location.search) {
  const params = new URLSearchParams(location.search)
  const campo = document.querySelector('#q')
  if (campo) campo.value = params.get('q') ?? ''
  desenhar(params).then((html) => {
    lista.outerHTML = html
    if (location.hash === '#resultado') document.querySelector('#resultado')?.scrollIntoView()
  })
}
