import type { Profitability, ProfitabilityRequest, ProfitGoal } from './api/schema'
import { number, parseAmount } from './format'
import { siteBandsFrom, type SiteTerms } from './siteBands'

const AI_RESPONSES_QUOTA = 'respostas_atendimento_ia_por_mes'
const PRODUCTS_QUOTA = 'produtos'

export type GoalDraft = Record<keyof ProfitGoal, string>

/** Mesma meta inicial do core (ProfitGoal.Initial), usada antes de o plano existir. */
export const INITIAL_PROFIT_GOAL: ProfitGoal = { profitPercent: 60, usagePercent: 70, customersPaid: 2, supportMinutes: 60 }

export function goalDraftFrom(goal: ProfitGoal | null | undefined): GoalDraft {
  const text = (value: number | undefined) => (value === undefined ? '' : String(value).replace('.', ','))
  return {
    profitPercent: text(goal?.profitPercent),
    usagePercent: text(goal?.usagePercent),
    customersPaid: text(goal?.customersPaid),
    supportMinutes: text(goal?.supportMinutes),
  }
}

/** Nulo quando falta algum número. Os limites de cada um são conferidos pelo core. */
export function goalFrom(draft: GoalDraft): ProfitGoal | null {
  const profitPercent = parseAmount(draft.profitPercent)
  const usagePercent = parseAmount(draft.usagePercent)
  const customersPaid = parseAmount(draft.customersPaid)
  const supportMinutes = parseAmount(draft.supportMinutes)
  if (profitPercent === null || usagePercent === null || customersPaid === null || supportMinutes === null) return null
  if (!Number.isInteger(customersPaid) || !Number.isInteger(supportMinutes)) return null
  return { profitPercent, usagePercent, customersPaid, supportMinutes }
}

export type OfferDraft = {
  price: string
  onRequest: boolean
  optionalAmounts: string[]
  /** Uma entrada para cada cota que os módulos marcados exigem, mesmo sem valor. */
  quotas: Record<string, { limit: string; unlimited: boolean } | undefined>
  site: SiteTerms
}

/** Os números para o cálculo, ou o motivo de ainda não dar para calcular. */
export type ProfitabilityInput = { request: ProfitabilityRequest } | { missing: string }

export function profitabilityInput(offer: OfferDraft, goalDraft: GoalDraft): ProfitabilityInput {
  if (offer.onRequest) return { missing: 'Plano sob consulta não tem preço para conferir.' }
  const price = parseAmount(offer.price)
  if (!price) return { missing: 'Informe o preço para ver se ele se paga.' }

  const ai = offer.quotas[AI_RESPONSES_QUOTA]
  const products = offer.quotas[PRODUCTS_QUOTA]
  if (ai?.unlimited || products?.unlimited)
    return { missing: 'Com cota ilimitada não dá para saber quanto o cliente pode custar. Informe um limite para calcular.' }

  // Só entram aqui as cotas dos módulos marcados. Contar uma cota vazia como zero mostraria um lucro que não existe.
  const limits = [AI_RESPONSES_QUOTA, PRODUCTS_QUOTA].filter((key) => key in offer.quotas).map((key) => offer.quotas[key]?.limit ?? '')
  if (limits.some((limit) => !Number.isInteger(parseAmount(limit))))
    return { missing: 'Informe as cotas de respostas da IA e de produtos, com números inteiros, para calcular.' }

  const site = siteBandsFrom(offer.site)
  if ('error' in site) return { missing: site.error }

  const goal = goalFrom(goalDraft)
  if (!goal) return { missing: 'Preencha a meta de lucro para calcular.' }

  return {
    request: {
      price,
      optionalAmount: offer.optionalAmounts.reduce((sum, amount) => sum + (parseAmount(amount) ?? 0), 0),
      aiResponses: parseAmount(ai?.limit ?? '') ?? 0,
      // Com a vitrine sozinha, a primeira faixa diz quantos produtos o preço do plano cobre.
      activeProducts: offer.site.included ? (site.bands[0]?.activeProducts ?? 0) : (parseAmount(products?.limit ?? '') ?? 0),
      goal,
      siteBands: site.bands,
      siteIncluded: offer.site.included,
    },
  }
}

export function customersText(count: number): string {
  return `${number(count)} ${count >= 2 ? 'clientes' : 'cliente'}`
}

export function verdictText(result: Profitability): string {
  const paid = result.customersPaid
  switch (result.verdict) {
    case 'loss':
      return 'Este preço dá prejuízo'
    case 'below_customers_goal':
      return `Não. Uma mensalidade paga só ${customersText(paid ?? 0)}`
    case 'below_profit_goal':
      return paid === null
        ? 'O lucro fica abaixo do esperado'
        : `Paga ${customersText(paid)}, mas o lucro fica abaixo do esperado`
    default:
      return paid === null ? 'Sim. O preço atende à meta' : `Sim. Uma mensalidade paga ${customersText(paid)}`
  }
}
