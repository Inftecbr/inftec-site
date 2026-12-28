import { money, parseAmount } from '../../../portal/format'
import { separateAmount, separateAmountError, type SeparateDraft, type SeparateItem } from '../../../portal/separatePrices'
import PortalCheck from '../forms/PortalCheck'
import { PortalField, PortalInput } from '../forms/PortalFormFields'

type Props = { items: SeparateItem[]; draft: SeparateDraft; onChange: (draft: SeparateDraft) => void }

/** Quanto custa cada opcional para o cliente que prefere uma cobrança para cada item. */
export default function SeparatePricesFields({ items, draft, onChange }: Props) {
  if (items.length === 0) return null
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Cobrança separada</p>
      <p className="text-xs text-text-muted mt-0.5">
        O cliente escolhe entre uma cobrança por mês, com os valores acima, ou uma cobrança para cada item, com os valores daqui. O plano custa o
        mesmo nas duas formas.
      </p>
      <div className="mt-3 space-y-3">
        <PortalCheck
          label="O cliente pode escolher cobranças separadas"
          checked={draft !== null}
          onChange={(on) => onChange(on ? {} : null)}
        />
        {draft
          ? items.map((item) => {
              const amount = separateAmount(draft, item)
              const single = parseAmount(item.single)
              return (
                <div key={item.key} className="grid gap-3 sm:grid-cols-[260px_220px] sm:items-start">
                  <div className="text-sm">
                    <span className="text-text-primary">{item.name}</span>
                    <span className="block text-xs text-text-muted">
                      {single === null ? 'Informe antes o valor na cobrança única.' : `Na cobrança única: ${money(single)}/mês`}
                    </span>
                  </div>
                  <PortalField label="Valor por mês (R$)" error={separateAmountError(amount, item.single)}>
                    <PortalInput
                      inputMode="decimal"
                      value={amount}
                      aria-label={`Valor por mês em cobrança separada: ${item.name}`}
                      onChange={(e) => onChange({ ...draft, [item.key]: e.target.value })}
                    />
                  </PortalField>
                </div>
              )
            })
          : null}
      </div>
    </div>
  )
}
