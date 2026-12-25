import type { WhatsAppNumbersOverPlan } from '../../../portal/api/schema'
import { money } from '../../../portal/format'
import { decisionFrom, type NumberAnswer, type NumberAnswers } from '../../../portal/whatsAppNumbers'
import { PortalField, PortalSelect } from '../forms/PortalFormFields'

type Props = {
  over: WhatsAppNumbersOverPlan
  answers: NumberAnswers
  /** Preço do plano novo. Nulo quando é sob consulta. */
  planPrice: number | null | undefined
  onChange: (answers: NumberAnswers) => void
}

const OPTIONS = [
  { value: '', label: 'Selecione…' },
  { value: 'keep', label: 'Manter ligado' },
  { value: 'disconnect', label: 'Desligar' },
]

const includedText = (count: number) => (count === 1 ? '1 número' : `${count} números`)

/** Ao diminuir o plano, a loja escolhe o que fazer com cada número. Nada é desligado nem cobrado sem essa resposta. */
export default function WhatsAppNumbersChoice({ over, answers, planPrice, onChange }: Props) {
  const numbers = over.numbers ?? []
  const decision = decisionFrom(over, answers)
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm text-warning">
        O cliente usa {includedText(numbers.length)} de WhatsApp e este plano inclui {includedText(over.included)}. Pergunte ao
        cliente o que fazer com cada um.{' '}
        {over.extraAmount == null
          ? 'Este plano não vende número a mais.'
          : `Cada número acima do incluído custa ${money(over.extraAmount)}/mês.`}
      </div>
      {numbers.map((x) => {
        const id = x.phoneNumberId ?? ''
        const name = x.displayNumber || x.verifiedName || 'Número sem identificação'
        return (
          <PortalField key={id} label={x.displayNumber && x.verifiedName ? `${name} · ${x.verifiedName}` : name}>
            <PortalSelect
              value={answers[id] ?? ''}
              aria-label={`O que fazer com ${name}`}
              options={OPTIONS}
              onChange={(e) => onChange({ ...answers, [id]: (e.target.value || undefined) as NumberAnswer | undefined })}
            />
          </PortalField>
        )
      })}
      <p className="text-sm text-text-secondary" role="status">
        {'error' in decision
          ? decision.error
          : decision.extraWhatsAppNumbersAccepted === 0
            ? 'Sem número a mais para cobrar.'
            : `${decision.extraWhatsAppNumbersAccepted} a mais: soma ${money(decision.extraWhatsAppNumbersAccepted * (over.extraAmount ?? 0))}/mês.${
                planPrice == null
                  ? ''
                  : ` Com o plano: ${money(planPrice + decision.extraWhatsAppNumbersAccepted * (over.extraAmount ?? 0))}/mês, com todos os módulos ligados.`
              }`}
      </p>
      <p className="text-xs text-text-muted">
        O número desligado para de receber e enviar mensagens pelo SaleFast assim que o plano é trocado. As conversas continuam
        guardadas.
      </p>
    </div>
  )
}
