/** O que só existe na loja de exemplo: a barra da Inftec e os avisos no lugar do WhatsApp e da área restrita. */
;(() => {
  // De onde a pessoa veio, para o botão Voltar levar ao site certo.
  let origin = ''
  let choosing = location.hash === '#escolhendo'
  try {
    const from = document.referrer && new URL(document.referrer)
    if (from && !from.pathname.startsWith('/exemplos/')) sessionStorage.setItem('exemplo-origem', /(^|\.)salefast\.com\.br$/.test(from.hostname) ? from.origin : '')
    origin = sessionStorage.getItem('exemplo-origem') ?? ''
    if (choosing) sessionStorage.setItem('exemplo-escolhendo', '1')
    choosing = sessionStorage.getItem('exemplo-escolhendo') === '1'
  } catch {
    // Sem memória no navegador, volta para o site da Inftec.
  }

  const bar = document.createElement('aside')
  bar.className = 'exemplo-barra'
  bar.setAttribute('aria-label', 'Site de exemplo')
  bar.innerHTML = '<a class="exemplo-voltar">Voltar</a><nav aria-label="Modelos para este negócio"></nav><a class="exemplo-quero">Quero este modelo</a>'
  const { loja } = document.body.dataset
  const negocio = window.EXEMPLO_MODELOS.find(({ modelos }) => modelos.some(({ slug }) => slug === loja))
  const modelo = negocio.modelos.find(({ slug }) => slug === loja)
  for (const { slug, estilo } of negocio.modelos) {
    const link = document.createElement('a')
    link.textContent = estilo
    link.href = `/exemplos/${slug}/index.html`
    if (slug === loja) link.setAttribute('aria-current', 'page')
    bar.querySelector('nav').append(link)
  }
  if (choosing) {
    // Aberta em outra aba, durante a contratação: a escolha continua esperando na aba de origem.
    bar.querySelector('.exemplo-voltar').remove()
    const note = document.createElement('p')
    note.textContent = 'Feche esta aba para continuar a contratação.'
    bar.querySelector('.exemplo-quero').replaceWith(note)
    bar.classList.add('exemplo-escolhendo')
  } else {
    const escolha = new URLSearchParams({ negocio: negocio.segment, modelo: modelo.modelo })
    bar.querySelector('.exemplo-voltar').href = origin ? `${origin}/vitrine#exemplos` : `/vitrine?${new URLSearchParams({ negocio: negocio.segment })}#exemplos`
    bar.querySelector('.exemplo-quero').href = origin ? `${origin}/#contato` : `/vitrine?${escolha}#precos`
  }
  document.body.append(bar)

  const NOTICES = {
    contato: ['Aqui o cliente fala com você', 'No site da sua empresa, este botão abre o seu WhatsApp com a mensagem pronta. Nesta loja de exemplo, ele não envia nada.'],
    area: ['Aqui a sua equipe entra', 'No site da sua empresa, este link abre a tela de entrada do SaleFast. É lá que você cuida dos produtos, das fotos e do site.'],
  }
  const notice = document.createElement('dialog')
  notice.className = 'exemplo-aviso'
  notice.innerHTML = '<h2></h2><p></p><form method="dialog"><button autofocus>Entendi</button></form>'
  document.body.append(notice)
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-exemplo-aviso]')
    if (!link) return
    event.preventDefault()
    const [title, text] = NOTICES[link.dataset.exemploAviso]
    notice.querySelector('h2').textContent = title
    notice.querySelector('p').textContent = text
    notice.showModal()
  })
})()
