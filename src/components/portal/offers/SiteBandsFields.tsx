import { addonAmountError, priceRuleError } from '../../../portal/format'
import { EMPTY_SITE_BAND, suggestedAddon, type SiteBandDraft } from '../../../portal/siteBands'
import PortalCheck from '../forms/PortalCheck'
import { PortalField, PortalInput } from '../forms/PortalFormFields'
import { PortalActionButton } from '../layout/PortalPageToolbar'

type Props = {
  /** A vitrine é o próprio plano, e não um adicional do SaleFast. */
  included: boolean
  bands: SiteBandDraft[]
  price: string
  productsQuota: string
  onChange: (bands: SiteBandDraft[]) => void
}

/** Preço da vitrine: por quantidade de produtos, que o cliente controla. Todas incluem 20 mil visitas por mês, e passar disso não cobra nada. */
export default function SiteBandsFields(props: Props) {
  return props.included ? <StandaloneBands {...props} /> : <AddonBand {...props} />
}

function AddonBand({ bands, productsQuota, onChange }: Props) {
  const band = bands[0]
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Vitrine como adicional</p>
      <p className="text-xs text-text-muted mt-0.5">
        Começa desligada. O valor soma à mensalidade quando o cliente liga. O limite de produtos é a cota do plano.
      </p>
      <div className="mt-3 space-y-3">
        <PortalCheck
          label="O cliente pode ligar a vitrine"
          checked={Boolean(band)}
          onChange={(on) => onChange(on ? [suggestedAddon(productsQuota)] : [])}
        />
        {band ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <AmountField
              value={band.amount}
              label="Valor por mês (R$)"
              error={addonAmountError(band.amount)}
              onChange={(amount) => onChange([{ ...band, amount }])}
            />
            <SearchesField value={band.searches} label="Buscas com IA por mês" onChange={(searches) => onChange([{ ...band, searches }])} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function StandaloneBands({ bands, price, onChange }: Props) {
  const change = (index: number, patch: Partial<SiteBandDraft>) =>
    onChange(bands.map((band, i) => (i === index ? { ...band, ...patch } : band)))
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Faixas da vitrine</p>
      <p className="text-xs text-text-muted mt-0.5">
        O cliente escolhe a faixa pela quantidade de produtos à venda. O valor da primeira é o preço do plano.
      </p>
      <div className="mt-3 space-y-3">
        {bands.map((band, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_100px] sm:items-start">
            <PortalField label="Até quantos produtos">
              <PortalInput
                inputMode="numeric"
                value={band.products}
                aria-label={`Produtos da faixa ${index + 1}`}
                onChange={(e) => change(index, { products: e.target.value })}
              />
            </PortalField>
            <SearchesField
              value={band.searches}
              label="Buscas com IA por mês"
              name={`Buscas com IA da faixa ${index + 1}`}
              onChange={(searches) => change(index, { searches })}
            />
            {index === 0 ? (
              <PortalField label="Valor por mês (R$)">
                <PortalInput value={price} disabled aria-label="Valor da faixa 1, igual ao preço do plano" />
              </PortalField>
            ) : (
              <AmountField
                value={band.amount}
                label="Valor por mês (R$)"
                name={`Valor da faixa ${index + 1}`}
                error={priceRuleError(band.amount, false)}
                onChange={(amount) => change(index, { amount })}
              />
            )}
            {index === 0 ? null : (
              <div className="sm:pt-6">
                <PortalActionButton variant="ghost" onClick={() => onChange(bands.filter((_, i) => i !== index))}>
                  Remover
                </PortalActionButton>
              </div>
            )}
          </div>
        ))}
        <PortalActionButton onClick={() => onChange([...bands, EMPTY_SITE_BAND])}>Adicionar faixa</PortalActionButton>
        <p className="text-xs text-text-muted">Depois das buscas com IA do mês, a busca do site continua funcionando sem IA.</p>
      </div>
    </div>
  )
}

type NumberFieldProps = { value: string; label: string; name?: string; onChange: (value: string) => void }

function AmountField({ value, label, name, error, onChange }: NumberFieldProps & { error?: string }) {
  return (
    <PortalField label={label} error={error}>
      <PortalInput inputMode="decimal" value={value} aria-label={name ?? label} onChange={(e) => onChange(e.target.value)} />
    </PortalField>
  )
}

function SearchesField({ value, label, name, onChange }: NumberFieldProps) {
  return (
    <PortalField label={label}>
      <PortalInput inputMode="numeric" value={value} aria-label={name ?? label} onChange={(e) => onChange(e.target.value)} />
    </PortalField>
  )
}
