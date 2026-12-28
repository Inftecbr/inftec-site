import { useEffect, useState } from 'react'
import { runtimeEnv } from '../../lib/envConfig'
import { BUSINESS_PARAM, MODEL_PARAM, type VitrineChoice } from './vitrineModels'

export type VitrineSize = { activeProducts: number; monthlyAiSearches: number; amount: number }
export type VitrineOffer = { code: string; description: string; trialDays: number; sizes: VitrineSize[] }

type PublicOffer = {
  code: string
  description?: string | null
  displayOrder: number
  trialDays: number
  priceOnRequest: boolean
  siteBands?: VitrineSize[] | null
}

export type VitrineOfferState = { status: 'loading' } | { status: 'unavailable' } | { status: 'ready'; offer: VitrineOffer }

export function toVitrineOffer(offers: PublicOffer[]): VitrineOffer | null {
  const offer = [...offers]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .find((x) => !x.priceOnRequest && x.siteBands && x.siteBands.length > 0)
  return offer
    ? {
        code: offer.code,
        description: offer.description ?? '',
        trialDays: offer.trialDays,
        sizes: [...offer.siteBands!].sort((a, b) => a.activeProducts - b.activeProducts),
      }
    : null
}

/** Preços do plano publicado no back-office. Sem resposta, a página não mostra preço nenhum. */
export function useVitrineOffer(): VitrineOfferState {
  const [state, setState] = useState<VitrineOfferState>({ status: runtimeEnv.apiBaseUrl ? 'loading' : 'unavailable' })

  useEffect(() => {
    if (!runtimeEnv.apiBaseUrl) return
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 8000)
    let left = false
    fetch(`${runtimeEnv.apiBaseUrl}/public/catalog/vitrine/offers`, { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((offers: PublicOffer[]) => {
        const offer = toVitrineOffer(offers)
        if (!left) setState(offer ? { status: 'ready', offer } : { status: 'unavailable' })
      })
      .catch(() => {
        if (!left) setState({ status: 'unavailable' })
      })
      .finally(() => clearTimeout(timer))
    return () => {
      left = true
      clearTimeout(timer)
      abort.abort()
    }
  }, [])

  return state
}

/**
 * Cadastro da Vitrine. Só existe quando o endereço das contas está configurado e o preço chegou;
 * antes disso, quem se interessa fala com a Inftec.
 */
export function vitrineSignupUrl(state: VitrineOfferState, size?: VitrineSize, choice?: VitrineChoice): string | null {
  if (!runtimeEnv.vitrineAccountUrl || state.status !== 'ready') return null
  const query = new URLSearchParams({ produto: 'vitrine', plano: state.offer.code })
  if (size) query.set('produtos', String(size.activeProducts))
  if (choice?.model) {
    query.set(BUSINESS_PARAM, choice.business.segment)
    query.set(MODEL_PARAM, choice.model.modelo)
  }
  return `${runtimeEnv.vitrineAccountUrl}/cadastro?${query}`
}

export const formatPrice = (amount: number) =>
  amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 })

export const formatCount = (count: number) => count.toLocaleString('pt-BR')
