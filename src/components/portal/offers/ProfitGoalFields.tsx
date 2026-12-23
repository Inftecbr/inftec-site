import type { GoalDraft } from '../../../portal/profitability'
import { PortalField, PortalInput } from '../forms/PortalFormFields'

const FIELDS: { key: keyof GoalDraft; label: string; hint: string }[] = [
  { key: 'profitPercent', label: 'Lucro esperado (%)', hint: 'Sobre o preço, depois dos custos do cliente.' },
  { key: 'usagePercent', label: 'Uso esperado (%)', hint: 'Quanto da cota cada cliente usa.' },
  { key: 'customersPaid', label: 'Clientes que uma mensalidade deve pagar', hint: 'Sua meta mínima.' },
  { key: 'supportMinutes', label: 'Suporte por cliente (minutos por mês)', hint: 'Atendimento feito por pessoas.' },
]

export default function ProfitGoalFields({
  goal,
  disabled,
  onChange,
}: {
  goal: GoalDraft
  disabled?: boolean
  onChange: (goal: GoalDraft) => void
}) {
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Meta de lucro (só a equipe vê)</p>
      <p className="text-xs text-text-muted mt-0.5">Avisa, mas não impede de publicar.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <PortalField key={field.key} label={field.label} hint={field.hint}>
            <PortalInput
              inputMode="decimal"
              value={goal[field.key]}
              disabled={disabled}
              onChange={(e) => onChange({ ...goal, [field.key]: e.target.value })}
            />
          </PortalField>
        ))}
      </div>
    </div>
  )
}
