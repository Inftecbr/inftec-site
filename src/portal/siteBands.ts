import type { SiteBand } from './api/schema'
import { parseAmount } from './format'

/** Módulo do core (OrganizationFeatureModules.Storefront). No plano, a vitrine já vem dentro do preço. */
export const STOREFRONT_MODULE = 'storefront'
/** Produto do core (CatalogProducts.Site): a vitrine vendida sem o SaleFast. */
export const SITE_PRODUCT = 'vitrine'

export type SiteBandDraft = { products: string; searches: string; amount: string }

export const EMPTY_SITE_BAND: SiteBandDraft = { products: '', searches: '', amount: '' }

/** Ponto de partida, com os valores que o dono aprovou em 23/12/2026. Todos podem ser mudados na tela. */
export const SUGGESTED_STANDALONE_BANDS: SiteBandDraft[] = [
  { products: '100', searches: '300', amount: '97' },
  { products: '300', searches: '900', amount: '147' },
  { products: '1400', searches: '1500', amount: '247' },
]
export const SITE_TRIAL_DAYS = '7'
/** Sem conversas nem canais para acompanhar, a vitrine sozinha pede menos atendimento. Estimativa, ainda sem medição. */
export const SITE_SUPPORT_MINUTES = '10'
/** Somados ao plano, que termina em 7, são múltiplos de 10: o total também termina em 7 (dono, 28/12/2026). */
const SUGGESTED_ADDONS = [
  { upTo: 100, searches: '300', amount: '50' },
  { upTo: 700, searches: '900', amount: '100' },
  { upTo: Infinity, searches: '1500', amount: '190' },
]

/** Junto com o SaleFast, a quantidade de produtos é a cota do plano. */
export function suggestedAddon(productsQuota: string): SiteBandDraft {
  const quota = parseAmount(productsQuota) ?? 0
  const { searches, amount } = SUGGESTED_ADDONS.find((x) => quota <= x.upTo) ?? SUGGESTED_ADDONS[0]
  return { products: '', searches, amount }
}

export function siteBandDrafts(bands: SiteBand[] | null | undefined): SiteBandDraft[] {
  return (bands ?? []).map((b) => ({
    products: String(b.activeProducts),
    searches: String(b.monthlyAiSearches),
    amount: String(b.amount),
  }))
}

export type SiteTerms = {
  included: boolean
  bands: SiteBandDraft[]
  price: string
  productsQuota: { limit: string; unlimited: boolean } | undefined
}

/**
 * Faixas prontas para a API, ou o que falta preencher. A primeira faixa da vitrine vendida sozinha é o próprio preço do plano,
 * e a do adicional aceita os produtos da cota do plano.
 */
export function siteBandsFrom({ included, bands, price, productsQuota }: SiteTerms): { bands: SiteBand[] } | { error: string } {
  if (!included && bands.length > 0 && (!productsQuota || productsQuota.unlimited))
    return { error: 'Para oferecer a vitrine, informe um limite na cota de produtos.' }

  const parsed = (included ? bands : bands.slice(0, 1)).map((band, index) => ({
    activeProducts: parseAmount(included ? band.products : (productsQuota?.limit ?? '')),
    monthlyAiSearches: parseAmount(band.searches),
    amount: parseAmount(included && index === 0 ? price : band.amount),
  }))
  const complete = parsed.every(
    (b) => Number.isInteger(b.activeProducts) && b.activeProducts !== 0 && Number.isInteger(b.monthlyAiSearches) && b.amount
  )
  return complete
    ? { bands: parsed as SiteBand[] }
    : { error: 'Preencha a vitrine com números: produtos e buscas inteiros, e o valor por mês.' }
}
