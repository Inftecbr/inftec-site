import type { OfferVersion, SeparatePrices } from './api/schema'
import { addonAmountError, parseAmount } from './format'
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

/** O próximo múltiplo de 10: 30 vira 40, 50 vira 60 e 100 vira 110. Assim o total do mês continua terminando em 7. */
export function suggestedSeparate(single: string): string {
  const amount = parseAmount(single)
  return amount === null ? '' : String((Math.floor(amount / 10) + 1) * 10)
}

export const separateAmount = (draft: SeparateDraft, { key, single }: SeparateItem) => draft?.[key] ?? suggestedSeparate(single)

export function separateAmountError(amount: string, single: string): string | undefined {
  const value = parseAmount(amount)
  const least = parseAmount(single)
  if (value !== null && least !== null && value < least) return `Não pode ser menor que na cobrança única (${single}).`
  return addonAmountError(amount)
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
