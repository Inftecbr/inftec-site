import type { OfferVersion, SeparatePrices } from './api/schema'
import { parseAmount, priceRuleError } from './format'
import { STOREFRONT_MODULE } from './siteBands'

const EXTRA_NUMBER = 'whatsapp_numbers'

/** Um item que o cliente pode ligar e desligar, com o valor dele quando tudo vem em uma cobrança. */
export type SeparateItem = { key: string; name: string; single: string }

/** O que a equipe digitou para cada item. Nulo: a oferta só vende em uma cobrança. */
export type SeparateDraft = Record<string, string> | null

type OptionalTerms = { optional: Record<string, string>; modules: string[]; siteBands: { amount: string }[]; extraNumber: string | null }

/** A vitrine vendida sozinha é um item só, e sob consulta o valor é negociado: não há o que separar. */
export function separateItems(terms: OptionalTerms & { onRequest: boolean }, moduleName: (key: string) => string): SeparateItem[] {
  if (terms.onRequest || terms.modules.includes(STOREFRONT_MODULE)) return []
  const modules = terms.modules.filter((key) => key in terms.optional).map((key) => ({ key, name: moduleName(key), single: terms.optional[key] }))
  const site = terms.siteBands.slice(0, 1).map((band) => ({ key: STOREFRONT_MODULE, name: 'Vitrine', single: band.amount }))
  const number = terms.extraNumber === null ? [] : [{ key: EXTRA_NUMBER, name: 'Cada número de WhatsApp a mais', single: terms.extraNumber }]
  return [...modules, ...site, ...number]
}

/** O próximo valor terminado em 7, como nos preços aprovados pelo dono em 25/12/2026: 30 vira 37, 47 vira 57 e 97 vira 107. */
export function suggestedSeparate(single: string): string {
  const amount = parseAmount(single)
  return amount === null ? '' : String(Math.floor((amount + 3) / 10) * 10 + 7)
}

export const separateAmount = (draft: SeparateDraft, { key, single }: SeparateItem) => draft?.[key] ?? suggestedSeparate(single)

export function separateAmountError(amount: string, single: string): string | undefined {
  const value = parseAmount(amount)
  const least = parseAmount(single)
  if (value !== null && least !== null && value < least) return `Não pode ser menor que na cobrança única (${single}).`
  return priceRuleError(amount, false)
}

export function separateDraft(version: OfferVersion | null | undefined): SeparateDraft {
  const prices = version?.separatePrices
  if (!prices) return null
  const site = (prices.siteBands ?? []).slice(0, 1).map((amount) => [STOREFRONT_MODULE, String(amount)])
  const number = prices.extraWhatsAppNumber == null ? [] : [[EXTRA_NUMBER, String(prices.extraWhatsAppNumber)]]
  return Object.fromEntries([...Object.entries(prices.modules ?? {}).map(([key, amount]) => [key, String(amount)]), ...site, ...number])
}

/** Preços prontos para a API, nulo quando a oferta não dá a escolha, ou o que falta preencher. */
export function separatePricesFrom(draft: SeparateDraft, items: SeparateItem[]): { prices: SeparatePrices | null } | { error: string } {
  if (!draft || items.length === 0) return { prices: null }
  const amounts = items.map((item) => ({ key: item.key, amount: parseAmount(separateAmount(draft, item)) }))
  if (amounts.some(({ amount }) => !amount)) return { error: 'Informe o valor de cada item em cobrança separada.' }

  const priced = amounts as { key: string; amount: number }[]
  return {
    prices: {
      modules: Object.fromEntries(
        priced.filter(({ key }) => key !== STOREFRONT_MODULE && key !== EXTRA_NUMBER).map(({ key, amount }) => [key, amount])
      ),
      siteBands: priced.filter(({ key }) => key === STOREFRONT_MODULE).map(({ amount }) => amount),
      extraWhatsAppNumber: priced.find(({ key }) => key === EXTRA_NUMBER)?.amount ?? null,
    },
  }
}
