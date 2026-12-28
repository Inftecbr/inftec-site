/**
 * O catálogo de uma loja de exemplo: os mesmos filtros do sistema de verdade (inftec-core, Storefront/Domain/Search), calculados no
 * navegador. Cada filtro lê um campo do cadastro. Quando um filtro mudar lá, mude aqui também.
 */
const LUGAR = 'Localização'
const ESTADOS = { MG: 'Minas Gerais', PR: 'Paraná', RJ: 'Rio de Janeiro', SC: 'Santa Catarina', SP: 'São Paulo' }
const DO_LUGAR = ['street', 'neighborhood', 'city', 'state']
const SEM_SENTIDO = new Set(
  'a o as os um uma de do da dos das em no na nos nas com sem para por pelo pela e ou que quero procuro ate reais mil carro carros moto motos imovel imoveis plano planos'.split(' '),
)

export const semAcento = (texto) => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const numero = (valor) => valor.toLocaleString('pt-BR')
const reais = (valor) => `R$ ${numero(valor)}`
const ler = (texto, padrao) => {
  const achado = semAcento(texto).match(padrao)
  return achado ? Number(achado[1].replace(/\./g, '')) : null
}
const nomeado = (texto, nomes) => nomes.find((nome) => semAcento(texto).includes(semAcento(nome).slice(0, -1)))

const escolha = (key, label, campo, mais = {}) => ({ key, label, kind: 'choice', opcoes: (p) => [p.campos[campo]], ...mais })
const categoria = (label) => ({ key: 'tipo', label, kind: 'choice', opcoes: (p) => [p.category] })
const itens = (key, label, campo) => ({ key, label, kind: 'all', opcoes: (p) => (p.campos[campo] ?? '').split(/\s*,\s*|\s+e\s+/) })
const temOuNao = (key, label, campo, opcao) => ({ key, label, kind: 'all', opcoes: (p) => [p.campos[campo] && !/^nao/.test(semAcento(p.campos[campo])) ? opcao : null] })
const aPartir = (key, label, um, campo, padrao) => ({
  key, label, kind: 'min', valor: (p) => ler(p.campos[campo], padrao), curto: (v) => `${v}+`,
  descreve: (v) => `${v} ${v === 1 ? um : label.toLowerCase()} ou mais`, frase: new RegExp(`(\\d+)\\s*${semAcento(um)}s?`),
})
const PRECO = { key: 'preco', label: 'Preço', kind: 'range', valor: (p) => p.priceAmount, curto: reais, descreve: (v) => `Até ${reais(v)}` }
const ANO = {
  key: 'ano', label: 'Ano', kind: 'range', valor: (p) => ler(p.campos.year_mileage, /\b((?:19|20)\d{2})\b/), curto: String,
  descreve: (v) => `A partir de ${v}`, comeca: true, todos: true, frase: /a partir de ((?:19|20)\d{2})/,
}
const KM = { key: 'km', label: 'Quilometragem', kind: 'max', valor: (p) => ler(p.campos.year_mileage, /([\d.]+) km/), curto: (v) => `${numero(v)} km`, descreve: (v) => `Até ${numero(v)} km` }
const marca = { key: 'marca', label: 'Marca', kind: 'choice', opcoes: (p) => [p.campos.model.split(/[\s,]/)[0]] }
const modelo = { key: 'modelo', label: 'Modelo', kind: 'choice', pai: 'marca', opcoes: (p) => [p.campos.model.split(/[\s,]+/)[1]] }
const TROCA = temOuNao('troca', 'Troca', 'trade_in', 'Aceita troca')

const FILTROS = {
  real_estate: [
    { key: 'finalidade', label: 'O que você quer', kind: 'one', opcoes: (p) => [p.campos.deal === 'Aluguel' ? 'Alugar' : 'Comprar'], apelidos: { alugar: /\b(para )?(alug\w*|locacao)\b/, comprar: /\b(para |a )?(comprar?|venda)\b/ } },
    { key: 'estado', label: 'Estado', kind: 'one', group: LUGAR, opcoes: (p) => [ESTADOS[p.campos.state]] },
    escolha('cidade', 'Cidade', 'city', { kind: 'one', group: LUGAR }),
    escolha('bairro', 'Bairro', 'neighborhood', { group: LUGAR, pai: 'cidade' }),
    escolha('rua', 'Rua', 'street', { kind: 'one', group: LUGAR, pai: 'cidade' }),
    categoria('Tipo de imóvel'), PRECO,
    aPartir('quartos', 'Quartos', 'quarto', 'rooms', /(\d+) quarto/), aPartir('suites', 'Suítes', 'suíte', 'rooms', /(\d+) suite/),
    aPartir('vagas', 'Vagas', 'vaga', 'rooms', /(\d+) vaga/), aPartir('banheiros', 'Banheiros', 'banheiro', 'bathrooms', /(\d+)/),
    { key: 'area', label: 'Área', kind: 'range', comeca: true, valor: (p) => ler(p.campos.area, /([\d.]+)/), curto: (v) => `${numero(v)} m²`, descreve: (v) => `A partir de ${numero(v)} m²` },
    { key: 'condominio', label: 'Condomínio', kind: 'max', valor: (p) => ler(p.campos.condo_fee, /([\d.]+)/), curto: reais, descreve: (v) => `Condomínio até ${reais(v)}` },
    temOuNao('financiamento', 'Financiamento', 'financing', 'Aceita financiamento'), itens('caracteristicas', 'Características', 'amenities'),
  ],
  automobile_sales: [
    marca, modelo, categoria('Carroceria'), PRECO, ANO, KM,
    { key: 'cambio', label: 'Câmbio', kind: 'choice', opcoes: (p) => [nomeado(p.campos.drivetrain, ['Automático', 'Manual'])] },
    { key: 'combustivel', label: 'Combustível', kind: 'choice', opcoes: (p) => [nomeado(p.campos.drivetrain, ['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico'])] },
    { key: 'cor', label: 'Cor', kind: 'choice', opcoes: (p) => [nomeado(p.campos.drivetrain, ['Azul', 'Bege', 'Branco', 'Cinza', 'Laranja', 'Prata', 'Preto', 'Verde', 'Vermelho'])] },
    itens('opcionais', 'Opcionais', 'options'), TROCA,
  ],
  motorcycle_sales: [
    categoria('Estilo'), marca, modelo,
    { key: 'cilindrada', label: 'Cilindrada', kind: 'range', comeca: true, valor: (p) => ler(p.campos.model, /(\d+) cc/), curto: (v) => `${numero(v)} cc`, descreve: (v) => `A partir de ${numero(v)} cc` },
    PRECO, ANO, KM, itens('partida-e-freios', 'Partida e freios', 'brakes'), TROCA,
  ],
  dental_clinic: [categoria('Tratamento'), escolha('profissional', 'Dentista', 'professional'), itens('convenios', 'Convênios', 'insurance'), PRECO],
  clinic: [
    categoria('Atendimento'), escolha('especialidade', 'Especialidade', 'specialty'), escolha('profissional', 'Médico', 'professional'),
    itens('convenios', 'Convênios', 'insurance'), PRECO,
  ],
  physiotherapy_clinic: [
    categoria('Atendimento'), escolha('area-de-atendimento', 'Área de atendimento', 'specialty'), escolha('profissional', 'Fisioterapeuta', 'professional'),
    temOuNao('em-casa', 'Atendimento em casa', 'home_visit', 'Atende em casa'), itens('convenios', 'Convênios', 'insurance'), PRECO,
  ],
  saas: [
    categoria('Tipo'), escolha('publico', 'Para quem é', 'audience'), PRECO, itens('recursos', 'Recursos incluídos', 'features'),
    temOuNao('teste', 'Teste grátis', 'trial', 'Tem teste grátis'),
  ],
}

const comOpcoes = (filtro) => ['one', 'choice', 'all'].includes(filtro.kind)
const opcoesDe = (filtro, p) => filtro.opcoes(p).filter(Boolean)
const chavesDe = (filtro, p) => opcoesDe(filtro, p).map(semAcento)
const pontas = (texto) => texto.split('-').map((n) => Number(n) || null)

/** Os dados como a página mostra: o lugar em uma linha só, no lugar do primeiro campo dele. */
export function dadosDe(loja, p) {
  const { street, neighborhood, city, state } = p.campos
  const lugar = [street, neighborhood, city && `${city} (${state})`].filter(Boolean).join(', ')
  const primeiro = Object.keys(loja.campos).find((campo) => DO_LUGAR.includes(campo) && p.campos[campo])
  return Object.entries(loja.campos)
    .filter(([campo]) => p.campos[campo] && (!DO_LUGAR.includes(campo) || campo === primeiro))
    .map(([campo, label]) => (campo === primeiro ? { label: LUGAR, value: lugar } : { label, value: p.campos[campo] }))
}

const resumoDe = (loja, p) =>
  dadosDe(loja, p).map(({ label, value }) => (/^\d+$/.test(value) ? `${label.toLowerCase()}: ${value}` : value)).filter((v) => v.length <= 60).slice(0, 3).join(', ')

export const cartao = (loja, p) => ({
  id: p.code, code: p.code, name: p.name, category: p.category, summary: resumoDe(loja, p), reserved: false, photo: p.photos[0],
  price: p.priceAmount === null ? null : `${reais(p.priceAmount)}${p.priceNote ? ` ${p.priceNote}` : ''}`,
})

function combina(filtro, valores, p) {
  if (!comOpcoes(filtro)) {
    const valor = filtro.valor(p)
    const [de, ate] = filtro.kind === 'range' ? pontas(valores[0]) : filtro.kind === 'min' ? [Number(valores[0]), null] : [null, Number(valores[0])]
    return valor !== null && (!de || valor >= de) && (!ate || valor <= ate)
  }
  const chaves = chavesDe(filtro, p)
  return filtro.kind === 'all' ? valores.every((v) => chaves.includes(v)) : valores.some((v) => chaves.includes(v))
}

/** Poucos valores redondos, espalhados pelo que a loja tem. */
function degraus(filtro, valores) {
  const distintos = [...new Set(valores)]
  if (filtro.todos) return distintos
  if (filtro.kind === 'min') return distintos.filter((v) => v <= 5)
  const quantos = filtro.kind === 'range' ? 8 : 5
  return Array.from({ length: quantos }, (_, i) => {
    const valor = valores[Math.max(0, Math.ceil((valores.length * (i + 1)) / quantos) - 1)]
    const passo = 10 ** Math.max(0, String(Math.trunc(valor)).length - 2)
    return Math.ceil(valor / passo) * passo
  })
}

function nomeDoNumero(filtro, texto) {
  if (filtro.kind !== 'range') return filtro.descreve(Number(texto))
  const [de, ate] = pontas(texto)
  const antes = ['preco', 'ano'].includes(filtro.key) ? '' : `${filtro.label}: `
  if (de && ate) return `${antes}${antes ? 'de' : 'De'} ${filtro.curto(de)} a ${filtro.curto(ate)}`
  return de ? `A partir de ${filtro.curto(de)}` : `Até ${filtro.curto(ate)}`
}

const raiz = (palavra) => semAcento(palavra).replace(/s$/, '').slice(0, 7)
const palavrasDe = (loja, p) =>
  new Set([p.name, p.category, p.highlight, ...Object.values(p.campos), ...Object.values(loja.campos).filter((_, i) => p.campos[Object.keys(loja.campos)[i]])].flatMap((t) => semAcento(t).split(/[^a-z0-9]+/)).filter(Boolean).map(raiz))

/** Transforma a frase em filtros; o que sobra vira palavra procurada nos dados de cada produto. */
function entender(loja, filtros, frase) {
  let resto = ` ${semAcento(frase)} `
  const pedidos = {}
  const tirar = (padrao) => {
    const achado = resto.match(padrao)
    if (achado) resto = resto.replace(achado[0], ' ')
    return achado
  }
  for (const filtro of filtros.filter((f) => f.frase)) {
    const achado = tirar(filtro.frase)
    if (achado) pedidos[filtro.key] = [filtro.kind === 'range' ? `${achado[1]}-` : achado[1]]
  }
  const preco = tirar(/(?:ate|menos de|maximo de|por)\s+(?:r\$\s*)?([\d.,]+)\s*(mil(?:hao|hoes)?)?(?:\s+reais)?|([\d.,]+)\s*(mil(?:hao|hoes)?)\b/)
  if (preco) {
    const valor = Number((preco[1] ?? preco[3]).replace(/\.(?=\d{3})/g, '').replace(',', '.'))
    const vezes = { mil: 1e3, milhao: 1e6, milhoes: 1e6 }[preco[2] ?? preco[4]] ?? 1
    if (valor) pedidos.preco = [`-${valor * vezes}`]
  }
  for (const filtro of filtros.filter(comOpcoes)) {
    for (const [opcao, padrao] of Object.entries(filtro.apelidos ?? {})) if (!pedidos[filtro.key] && tirar(padrao)) pedidos[filtro.key] = [opcao]
    const opcoes = [...new Set(loja.produtos.flatMap((p) => chavesDe(filtro, p)))].sort((a, b) => b.length - a.length)
    for (const opcao of opcoes)
      if (tirar(new RegExp(`\\b${opcao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`)) && (filtro.kind !== 'one' || !pedidos[filtro.key])) (pedidos[filtro.key] ??= []).push(opcao)
  }
  const palavras = resto.split(/[^a-z0-9]+/).filter((p) => p.length > 1 && !SEM_SENTIDO.has(p))
  const conhece = (palavra) => loja.produtos.some((p) => palavrasDe(loja, p).has(raiz(palavra)))
  return { pedidos, words: palavras.filter(conhece), unknown: palavras.filter((p) => !conhece(p)) }
}

/** A mesma resposta que o sistema dá para uma busca. */
export function pesquisar(loja, { phrase = '', filters = {}, words = [], order = 'newest' }) {
  const filtros = FILTROS[loja.segment]
  const lido = entender(loja, filtros, phrase)
  const palavras = [...new Set([...words, ...lido.words])]
  const pedidos = {}
  const porPalavra = loja.produtos.filter((p) => palavras.every((palavra) => palavrasDe(loja, p).has(raiz(palavra))))
  for (const filtro of filtros) {
    let valores = filters[filtro.key] ?? lido.pedidos[filtro.key]
    if (comOpcoes(filtro) && valores) {
      // Quem troca a cidade não fica preso no bairro da outra.
      const pai = filtro.pai && pedidos[filtro.pai] ? filtros.find((f) => f.key === filtro.pai) : null
      const dentro = new Set(loja.produtos.filter((p) => !pai || combina(pai, pedidos[pai.key], p)).flatMap((p) => chavesDe(filtro, p)))
      valores = valores.map(semAcento).filter((v) => dentro.has(v))
    }
    if (valores?.length) pedidos[filtro.key] = valores
  }

  const passam = (pedido, menos = () => false) =>
    porPalavra.filter((p) => filtros.every((f) => !pedido[f.key] || menos(f) || combina(f, pedido[f.key], p)))
  const descrever = (filtro) => {
    const { key, label, kind, group = null, pai } = filtro
    const base = { key, label, kind, group, options: [], upper: [], waitsFor: null }
    const restantes = passam(pedidos, (outro) => (outro === filtro ? kind !== 'all' : outro.pai === key))
    const pedido = pedidos[key]
    if (comOpcoes(filtro)) {
      const conta = new Map()
      const nomes = new Map(loja.produtos.flatMap((p) => opcoesDe(filtro, p)).map((nome) => [semAcento(nome), nome]))
      for (const p of restantes) for (const chave of new Set(chavesDe(filtro, p))) conta.set(chave, (conta.get(chave) ?? 0) + 1)
      const doPai = pai && filtros.find((f) => f.key === pai)
      if (doPai && !pedidos[pai] && !pedido && conta.size > 0 && new Set(restantes.flatMap((p) => chavesDe(doPai, p))).size > 1) return { ...base, waitsFor: doPai.label }
      for (const chave of pedido ?? []) if (!conta.has(chave)) conta.set(chave, 0)
      const options = [...conta].map(([value, count]) => ({ value, label: nomes.get(value), count })).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
      const ajuda = kind === 'all' ? options.some((o) => o.count < restantes.length) : options.length > 1
      return ajuda || pedido ? { ...base, options } : null
    }
    const valores = restantes.map(filtro.valor).filter((v) => v !== null).sort((a, b) => a - b)
    const oferecer = (escrever, nome, escolhido, sobe) =>
      [...new Set([...degraus(filtro, valores), ...(escolhido ? [escolhido] : [])])]
        .sort((a, b) => a - b)
        .map((v) => ({ value: escrever(v), label: nome(v), count: valores.filter((x) => (sobe ? x >= v : x <= v)).length }))
        .filter((o) => o.count > 0 || (escolhido && o.value === escrever(escolhido)))
    const [de, ate] = !pedido ? [] : kind === 'range' ? pontas(pedido[0]) : [Number(pedido[0]), Number(pedido[0])]
    const options = kind === 'range' ? oferecer((v) => `${v}-`, filtro.curto, de, true) : oferecer(String, kind === 'min' ? filtro.curto : filtro.descreve, de, kind === 'min')
    const upper = kind === 'range' ? oferecer((v) => `-${v}`, filtro.curto, ate, false) : []
    return pedido || [...options, ...upper].some((o) => o.count < restantes.length) ? { ...base, options, upper } : null
  }

  const applied = filtros.flatMap((filtro) =>
    (pedidos[filtro.key] ?? []).map((value) => ({
      key: filtro.key, value,
      label: comOpcoes(filtro) ? loja.produtos.flatMap((p) => opcoesDe(filtro, p)).find((nome) => semAcento(nome) === value) : nomeDoNumero(filtro, value),
    })),
  )
  const achados = passam(pedidos)
  if (order !== 'newest')
    achados.sort((a, b) => (a.priceAmount === null) - (b.priceAmount === null) || (a.priceAmount - b.priceAmount) * (order === 'lowest' ? 1 : -1))
  const waysOut = achados.length > 0 ? [] : applied
    .map((filtro) => {
      const sobra = pedidos[filtro.key].filter((v) => v !== filtro.value)
      return { ...filtro, total: passam({ ...pedidos, [filtro.key]: sobra.length ? sobra : undefined }).length }
    })
    .filter((saida) => saida.total > 0).sort((a, b) => b.total - a.total).slice(0, 3)
  return {
    items: achados.map((p) => cartao(loja, p)), total: achados.length, page: 1, pageSize: 24, filters: filtros.map(descrever).filter(Boolean), applied,
    words: palavras, unknown: lido.unknown, waysOut, order, hasPrices: achados.some((p) => p.priceAmount !== null),
  }
}
