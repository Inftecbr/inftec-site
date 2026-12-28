/** O que só existe na loja de exemplo: a barra da Inftec e os avisos no lugar do WhatsApp e da área restrita. */
;(() => {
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
  bar.querySelector('b').textContent = document.body.dataset.exemplo
  bar.querySelector('.exemplo-quero').href = origin ? `${origin}/#contato` : '/contato'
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
