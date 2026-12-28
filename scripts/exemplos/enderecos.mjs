/** Os endereços da loja de exemplo. A Vitrine acha que está em um site só dela; aqui cada loja mora em /exemplos/nome. */
const legivel = (texto) => texto.replaceAll('&amp;', '&').replaceAll('&#38;', '&')

export function enderecoLocal(base, endereco) {
  const [, caminho, busca = '', parte = ''] = endereco.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)
  if (caminho.startsWith('/exemplos/')) return endereco
  if (caminho === '/') return `${base}/${busca.length > 1 ? 'busca' : 'index'}.html${busca.length > 1 ? busca : ''}${parte}`
  return `${base}${caminho}.html${parte}`
}

/** Fotos, contatos e endereços de um pedaço de página feito pela Vitrine. */
export const adaptar = (base, html) =>
  html
    .replace(/\/foto\/[^/"\s]+\/([^/"\s]+)\/(mini|card|page)\.webp/g, '/exemplos/fotos/$1-$2.webp')
    .replace(/href="(https:\/\/wa\.me\/|tel:)[^"]*"( target="_blank")?( rel="noopener")?/g, 'href="#contato" data-exemplo-aviso="contato"')
    .replace(/href="[^"]*\/login"( rel="nofollow")?/g, 'href="#area-restrita" data-exemplo-aviso="area"')
    .replace(/href="(\/(?!\/)[^"]*)"/g, (_, endereco) => `href="${enderecoLocal(base, legivel(endereco)).replaceAll('&', '&amp;')}"`)
