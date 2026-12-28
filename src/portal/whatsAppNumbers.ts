import { isApiError } from '../lib/api/apiError'
import type { WhatsAppNumbersOverPlan } from './api/schema'
import { priceRuleError } from './format'

/** Cota do core (QuotaTypes.WhatsAppNumbers). */
export const WHATSAPP_NUMBERS_QUOTA = 'numeros_whatsapp'
/** Valor aprovado pelo dono em 25/12/2026. Pode ser mudado na tela. */
export const SUGGESTED_EXTRA_NUMBER_AMOUNT = '97'

export const extraNumberAmountError = (amount: string) => priceRuleError(amount, false)

/** O que o core pede quando o cliente usa mais números do que o plano novo inclui. */
export function numbersOverPlan(error: unknown): WhatsAppNumbersOverPlan | null {
  if (!isApiError(error) || error.status !== 409) return null
  const body = error.body as Partial<WhatsAppNumbersOverPlan> | null | undefined
  return body?.error === 'whatsapp_numbers_over_plan' ? (body as WhatsAppNumbersOverPlan) : null
}

export type NumberAnswer = 'keep' | 'disconnect'
export type NumberAnswers = Record<string, NumberAnswer | undefined>

export type NumbersDecision = { disconnectWhatsAppNumbers: string[]; extraWhatsAppNumbersAccepted: number }

/** A resposta do cliente pronta para a API, ou o que falta responder. */
export function decisionFrom(over: WhatsAppNumbersOverPlan, answers: NumberAnswers): NumbersDecision | { error: string } {
  const ids = (over.numbers ?? []).map((x) => x.phoneNumberId ?? '')
  if (ids.some((id) => !answers[id])) return { error: 'Escolha o que fazer com cada número, conforme a resposta do cliente.' }

  const disconnect = ids.filter((id) => answers[id] === 'disconnect')
  const extra = Math.max(0, ids.length - disconnect.length - over.included)
  if (extra > 0 && over.extraAmount == null)
    return { error: `Este plano não vende número a mais. Desligue mais ${extra === 1 ? '1 número' : `${extra} números`}.` }
  return { disconnectWhatsAppNumbers: disconnect, extraWhatsAppNumbersAccepted: extra }
}
