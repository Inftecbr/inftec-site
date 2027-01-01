/** Formatação e rótulos em português das telas do back-office. */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const dateFmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function money(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : brl.format(value)
}

export function number(value: number, decimals = 1): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: decimals })
}

const WITH_THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/
const PLAIN_NUMBER = /^\d+([.,]\d+)?$/
const AMOUNT_SCALE = /^([\d.,]+)\s*(milh(?:[aã]o|[oõ]es)|mil|mi)$/i
const TYPED_SCALE = /(\d[\d.,]*)\s*(milh(?:[aã]o?|[oõ](?:es?)?)?|mil?|m)/i
const amountDigits = (text: string) => text.replace(/[^\d.,-]/g, '')

/**
 * O que um campo de valor deixa digitar: algarismos, ponto, vírgula e as palavras "mil", "milhão" e "milhões".
 * Apagar "mil" de "12 mil" deixaria R$ 12. O sinal de menos fica, para a conferência recusar.
 */
export function amountText(text: string): string {
  const scale = TYPED_SCALE.exec(text)
  if (!scale) return amountDigits(text)
  const before = amountDigits(text.slice(0, scale.index))
  return `${before}${scale[1]} ${scale[2]}${amountDigits(text.slice(scale.index + scale[0].length))}`
}

/**
 * Lê um valor digitado em português: "1.500", "1.500,50", "1500,5", "12 mil" e também "12.5".
 * Ponto seguido de três algarismos separa milhar. Nulo quando está vazio, é negativo ou não dá para entender.
 */
export function parseAmount(text: string): number | null {
  const scaled = AMOUNT_SCALE.exec(text.trim())
  if (scaled) {
    const value = parseAmount(scaled[1])
    return value === null ? null : Number((value * (scaled[2].toLowerCase() === 'mil' ? 1_000 : 1_000_000)).toFixed(6))
  }
  const typed = text.trim()
  if (WITH_THOUSANDS.test(typed)) return Number(typed.replace(/\./g, '').replace(',', '.'))
  return PLAIN_NUMBER.test(typed) ? Number(typed.replace(',', '.')) : null
}

export function date(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '—' : dateFmt.format(d)
}

const billingDayFmt = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

/** Dia da cobrança no fuso da cobrança (Brasília), o mesmo que o SaleFast mostra ao cliente. */
export function billingDay(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '—' : billingDayFmt.format(d)
}

/** Último dia de uso de um período que termina na virada para `endsAtUtc`: o dia antes da cobrança. */
export function lastDayBefore(endsAtUtc: string | null | undefined): string {
  if (!endsAtUtc) return '—'
  const t = Date.parse(endsAtUtc)
  return Number.isNaN(t) ? '—' : billingDayFmt.format(new Date(t - 1))
}

/** O fim da assinatura como o cliente lê no SaleFast: no teste, o último dia grátis e o dia da 1ª cobrança. */
export function subscriptionPeriod(status: string | null | undefined, expiresAtUtc: string | null | undefined): string {
  if ((status ?? '').toLowerCase() === 'trial')
    return `teste grátis até ${lastDayBefore(expiresAtUtc)}, 1ª cobrança em ${billingDay(expiresAtUtc)}`
  return `até ${billingDay(expiresAtUtc)}`
}

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Quem fez: o e-mail quando existe; um identificador interno (auth0|..., google-oauth2|..., GUID) não aparece na tela. */
export function who(value: string | null | undefined): string {
  const text = (value ?? '').trim()
  if (!text) return '—'
  if (text.includes('@')) return text
  if (/^(system|sistema|worker|scheduler)\b/i.test(text)) return 'Sistema'
  if (text.includes('|') || GUID.test(text)) return 'Sem e-mail registrado'
  return text
}

/** Data sem hora ("2026-10-01"): não passa por fuso, senão viraria o dia anterior no Brasil. */
export function calendarDay(value: string): string {
  return value.slice(0, 10).split('-').reverse().join('/')
}

/** Preço por mensagem, com as casas que a Meta usa: "R$ 0,035". */
export function messagePrice(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 6 })
}

export function dateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '—' : dateTimeFmt.format(d)
}

const brasiliaFmt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })

/** Hora de Brasília, em qualquer computador: é a mesma que a equipe digita ao registrar uma parada. */
export const brasiliaTime = (value: string): string => brasiliaFmt.format(new Date(value))

/** O que um campo de data e hora traz ("2026-12-31T14:05"), lido como hora de Brasília, que não tem horário de verão. */
export const fromBrasilia = (typed: string): string => `${typed}:00-03:00`

/** "2 dias, 3 horas e 1 minuto". */
export function duration(minutes: number): string {
  const parts = [
    [Math.floor(minutes / 1440), 'dia', 'dias'],
    [Math.floor((minutes % 1440) / 60), 'hora', 'horas'],
    [minutes % 60, 'minuto', 'minutos'],
  ] as const
  const text = parts.filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`)
  return text.length > 1 ? `${text.slice(0, -1).join(', ')} e ${text[text.length - 1]}` : (text[0] ?? '0 minutos')
}

/** Competência AAAAMM → "12/2026". */
export function yearMonth(value: number | null | undefined): string {
  if (!value) return '—'
  const text = String(value)
  return `${text.slice(4, 6)}/${text.slice(0, 4)}`
}

export function currentYearMonth(now = new Date()): number {
  return now.getFullYear() * 100 + (now.getMonth() + 1)
}

export type Tone = 'success' | 'warning' | 'muted' | 'data'

const TENANT_STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Ativo', tone: 'success' },
  trial: { label: 'Trial', tone: 'data' },
  suspended: { label: 'Suspenso', tone: 'warning' },
  expired: { label: 'Expirado', tone: 'muted' },
}

export function tenantStatus(status: string | null | undefined) {
  return TENANT_STATUS[(status ?? '').toLowerCase()] ?? { label: status || 'Indisponível', tone: 'muted' as Tone }
}

const SUBSCRIPTION_STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Ativa', tone: 'success' },
  trial: { label: 'Trial', tone: 'data' },
  expired: { label: 'Expirada', tone: 'muted' },
  canceled: { label: 'Cancelada', tone: 'muted' },
  courtesy: { label: 'Cortesia', tone: 'data' },
}

export function subscriptionStatus(status: string | null | undefined) {
  return SUBSCRIPTION_STATUS[(status ?? '').toLowerCase()] ?? { label: status || 'Sem assinatura', tone: 'muted' as Tone }
}

const INVOICE_SITUATION: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'Em aberto', tone: 'data' },
  overdue: { label: 'Vencida', tone: 'warning' },
  paid: { label: 'Paga', tone: 'success' },
  cancelled: { label: 'Cancelada', tone: 'muted' },
}

export function invoiceSituation(situation: string | null | undefined) {
  return INVOICE_SITUATION[(situation ?? '').toLowerCase()] ?? { label: situation || '—', tone: 'muted' as Tone }
}

const OFFER_STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: 'Rascunho', tone: 'muted' },
  published: { label: 'À venda', tone: 'success' },
  retired: { label: 'Aposentado', tone: 'muted' },
}

export function offerStatus(status: string | null | undefined) {
  return OFFER_STATUS[(status ?? '').toLowerCase()] ?? { label: status || '—', tone: 'muted' as Tone }
}

const ACTIONS: Record<string, string> = {
  'tenant.suspended': 'Suspendeu o cliente',
  'tenant.reactivated': 'Reativou o cliente',
  'tenant.plan_activated': 'Ativou um plano',
  'tenant.contracted': 'Cliente contratou pela plataforma',
  'tenant.cancellation_requested': 'Cliente cancelou o contrato',
  'tenant.cancellation_undone': 'Cliente desistiu do cancelamento',
  'tenant.card_changed': 'Cliente trocou o cartão',
  'tenant.package_paid': 'Cliente pagou um pacote no Pix ou no boleto',
  'tenant.payment_form_change_requested': 'Cliente pediu outra troca da forma de pagamento',
  'tenant.payment_form_change_approved': 'Aprovou outra troca da forma de pagamento',
  'tenant.payment_form_change_refused': 'Recusou outra troca da forma de pagamento',
  'tenant.optional_items_removed': 'Cliente tirou opcionais da mensalidade recusada',
  'tenant.refund_requested': 'Devolveu dinheiro ao cliente',
  'tenant.refund_made_by_hand': 'Registrou uma devolução feita por transferência',
  'tenant.outage_credited': 'Cliente ganhou desconto por sistema fora do ar',
  'tenant.credit_paid_out': 'Devolveu em dinheiro o desconto do cliente',
  'tenant.contract_ended': 'Contrato encerrado',
  'tenant.courtesy_granted': 'Concedeu cortesia',
  'tenant.courtesy_revoked': 'Encerrou a cortesia',
  'tenant.courtesy_expired': 'Cortesia venceu',
  'tenant.courtesy_superseded': 'Cortesia encerrada por troca de plano',
}

const COURTESY_STATE: Record<string, { label: string; tone: Tone }> = {
  open: { label: 'Em andamento', tone: 'data' },
  revoked: { label: 'Encerrada pela equipe', tone: 'muted' },
  expired: { label: 'Venceu', tone: 'muted' },
  superseded: { label: 'Substituída por plano', tone: 'muted' },
}

export function courtesyState(state: string | null | undefined) {
  return COURTESY_STATE[state ?? ''] ?? { label: state || '—', tone: 'muted' as Tone }
}

export function actionLabel(action: string | null | undefined): string {
  return ACTIONS[action ?? ''] ?? action ?? '—'
}

export function healthStatus(status: string | null | undefined) {
  switch ((status ?? '').toLowerCase()) {
    case 'ok':
      return { label: 'OK', tone: 'success' as Tone }
    case 'degraded':
      return { label: 'Degradado', tone: 'warning' as Tone }
    default:
      return { label: 'Fora do ar', tone: 'warning' as Tone }
  }
}

/** Commercial rule enforced by the core at publish time: whole reais ending in 7. */
export function priceRuleError(price: string, onRequest: boolean): string | undefined {
  if (onRequest || price.trim() === '') return undefined
  const value = parseAmount(price)
  if (value === null) return 'Escreva só o número, como 297 ou 1.297.'
  if (Number.isInteger(value) && value % 10 === 7) return undefined
  return 'Para publicar, o preço precisa ser inteiro e terminar em 7.'
}

/** O preço principal é o do Pix e do boleto; o do cartão pode ser maior, para cobrir a taxa. Vazio: custa o mesmo. */
export function cardPriceError(cardPrice: string, price: string, onRequest: boolean): string | undefined {
  const error = priceRuleError(cardPrice, onRequest)
  if (error || onRequest || cardPrice.trim() === '') return error
  const card = parseAmount(cardPrice)
  const base = parseAmount(price)
  return card !== null && base !== null && card < base ? 'Não pode ser menor que o preço no Pix e no boleto.' : undefined
}

/** Preço terminado em 7, mais ou menos múltiplos de 10, continua terminando em 7. */
export function addonAmountError(amount: string): string | undefined {
  if (amount.trim() === '') return undefined
  const value = parseAmount(amount)
  if (value !== null && Number.isInteger(value) && value > 0 && value % 10 === 0) return undefined
  return 'Para publicar, use um múltiplo de 10 (ex.: 30).'
}

/** Um item vendido à parte nasce desligado: dizer "desligado pelo cliente" seria afirmar algo que ele pode nunca ter feito. */
export function optionalModuleState(state: string | null | undefined, offFromUtc: string | null | undefined, startsOff = false): string {
  if (state === 'turning_off') return `Ligado até a próxima cobrança. O cliente desligou a partir de ${date(offFromUtc)}`
  if (state !== 'off') return 'Ligado'
  return startsOff ? 'Vendido à parte. Desligado: não entra na mensalidade até o cliente ligar' : `Desligado pelo cliente desde ${date(offFromUtc)}`
}

type ContractedBands = { bands: { activeProducts: number; amount: number }[] | null; current: number | null; next: number | null; nextMonthUtc: string | null }

/** A vitrine do cliente em uma linha: a faixa em vigor e, se ele pediu, a do mês seguinte. */
export function sitePlanState({ bands, current, next, nextMonthUtc }: ContractedBands): string {
  const name = (index: number | null) => {
    const band = index === null ? undefined : bands?.[index]
    return band ? `até ${number(band.activeProducts)} produtos, ${money(band.amount)}/mês` : 'desligada'
  }
  const now = name(current)
  const text = `${now.charAt(0).toUpperCase()}${now.slice(1)}`
  return next === current ? text : `${text}. A partir de ${date(nextMonthUtc)}: ${name(next)}`
}
