/** O que só existe na loja de exemplo: a barra da Inftec, a busca com páginas prontas e o aviso no lugar do WhatsApp. */
;(() => {
  const loja = window.EXEMPLO
  const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const key = (entries) =>
    new URLSearchParams(entries.filter(([, value]) => value).sort(([a, x], [b, y]) => (a + x < b + y ? -1 : 1))).toString()
  const open = (entries) => {
    const found = key(entries)
    location.href = `${found ? loja.buscas[found] ?? loja.inicio : loja.inicio}#resultado`
  }

  // De onde a pessoa veio, para o botão Voltar levar ao site certo.
  let origin = ''
  try {
    const from = document.referrer && new URL(document.referrer)
    if (from && !from.pathname.startsWith('/exemplos/')) sessionStorage.setItem('exemplo-origem', /(^|\.)salefast\.com\.br$/.test(from.hostname) ? from.origin : '')
    origin = sessionStorage.getItem('exemplo-origem') ?? ''
  } catch {
    // Sem memória no navegador, volta para o site da Inftec.
  }

  const bar = document.createElement('aside')
  bar.className = 'exemplo-barra'
  bar.setAttribute('aria-label', 'Site de exemplo')
  bar.innerHTML = '<a class="exemplo-voltar">Voltar</a><p><b></b><span>Site de exemplo da Vitrine</span></p><a class="exemplo-quero">Quero um site assim</a>'
  bar.querySelector('.exemplo-voltar').href = `${origin}/vitrine#exemplos`
  bar.querySelector('b').textContent = loja.nome
  bar.querySelector('.exemplo-quero').href = origin ? `${origin}/#contato` : '/contato'
  document.body.append(bar)

  document.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const data = [...new FormData(event.target)].map(([name, value]) => [name, String(value)])
      const phrase = plain(data.find(([name]) => name === 'q')?.[1] ?? '')
      if (!data.some(([name]) => name === 'q')) return open(data)
      const ready = Object.keys(loja.buscas).find((query) => plain(new URLSearchParams(query).get('q') ?? '') === phrase)
      if (phrase && ready) return void (location.href = `${loja.buscas[ready]}#resultado`)
      const limit = Number(phrase.match(/ate (\d+) mil/)?.[1] ?? 0) * 1000 || Number(phrase.match(/ate (\d+)/)?.[1] ?? 0)
      open([
        ['f.tipo', loja.tipos.find((type) => phrase.includes(plain(type))) ?? ''],
        ['f.preco', String((limit && loja.precos.find((price) => price >= limit)) || '')],
      ])
    },
    true,
  )

  const notice = document.createElement('dialog')
  notice.className = 'exemplo-aviso'
  notice.innerHTML =
    '<h2>Aqui o cliente fala com você</h2><p>No site da sua empresa, este botão abre o seu WhatsApp com a mensagem pronta. Nesta loja de exemplo, ele não envia nada.</p><form method="dialog"><button autofocus>Entendi</button></form>'
  document.body.append(notice)
  notice.querySelector('button').addEventListener('click', (event) => {
    event.preventDefault()
    notice.close()
  })
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-exemplo-contato]')) return
    event.preventDefault()
    notice.showModal()
  })
})()
