import { useEffect, useState } from 'react'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput } from '../../components/portal/forms/PortalFormFields'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { OperatingCostsRequest } from '../../portal/api/schema'
import { dateTime, parseAmount, who } from '../../portal/format'
import { useOperatingCosts, useSaveOperatingCosts } from '../../portal/query/hooks'

type CostKey = keyof OperatingCostsRequest
type CostField = { key: CostKey; label: string; hint: string }

const ESTIMATE = 'O valor inicial é uma estimativa, ainda sem medição.'

const PER_CUSTOMER: CostField[] = [
  { key: 'aiPerThousandResponses', label: 'IA, por mil respostas (R$)', hint: ESTIMATE },
  { key: 'photoSizeMb', label: 'Tamanho de uma foto (MB)', hint: ESTIMATE },
  { key: 'storagePerGb', label: 'Guardar 1 GB por mês (R$)', hint: 'Tabela da AWS em São Paulo, dólar a R$ 5,66.' },
  { key: 'infrastructurePerCustomer', label: 'Banco, cópias e tráfego, por cliente (R$)', hint: ESTIMATE },
  { key: 'processingPerThousandResponses', label: 'Processamento, por mil respostas (R$)', hint: ESTIMATE },
  { key: 'supportPerHour', label: 'Hora de suporte (R$)', hint: ESTIMATE },
]
const SITE: CostField[] = [
  { key: 'siteCostPerThousandVisits', label: 'Mil visitas a um site (R$)', hint: ESTIMATE },
  { key: 'siteVisitsPerMonth', label: 'Visitas por mês em cada site', hint: 'Só para a conta. Cada plano inclui 20 mil; quem passa continua no ar e não paga a mais.' },
  { key: 'aiPerThousandSiteSearches', label: 'IA, por mil buscas no site (R$)', hint: ESTIMATE },
  { key: 'siteInfrastructurePerCustomer', label: 'Servidor dos sites, por cliente (R$)', hint: ESTIMATE },
  { key: 'siteSupportMinutes', label: 'Suporte a mais por cliente com site (minutos por mês)', hint: ESTIMATE },
]
const PER_PAYMENT: CostField[] = [
  { key: 'cardPercent', label: 'Taxa do cartão no Asaas (%)', hint: 'Tabela do Asaas.' },
  { key: 'cardFixedFee', label: 'Valor fixo por cobrança (R$)', hint: 'Tabela do Asaas.' },
  { key: 'taxPercent', label: 'Imposto (%)', hint: 'Simples Nacional, primeira faixa.' },
]
const FIXED: CostField[] = [
  { key: 'companyFixedPerMonth', label: 'Custo fixo da empresa (R$)', hint: 'O que a empresa paga todo mês, com ou sem cliente.' },
  { key: 'serversPerMonth', label: 'Servidores de produção (R$)', hint: 'A conta mensal da nuvem.' },
]
const ALL_FIELDS = [...PER_CUSTOMER, ...SITE, ...PER_PAYMENT, ...FIXED]

type Draft = Partial<Record<CostKey, string>>

export default function PortalOperatingCostsPage() {
  const toast = usePortalToast()
  const saved = useOperatingCosts()
  const save = useSaveOperatingCosts()
  const [draft, setDraft] = useState<Draft>({})

  useEffect(() => {
    const costs = saved.data?.costs
    if (costs) setDraft(Object.fromEntries(ALL_FIELDS.map(({ key }) => [key, String(costs[key]).replace('.', ',')])))
  }, [saved.data])

  if (saved.isLoading) return <PortalLoadingState label="Carregando custos…" />
  if (saved.isError || !saved.data) {
    return <PortalErrorState message={errorMessage(saved.error)} onRetry={() => void saved.refetch()} />
  }

  async function submit() {
    const amounts = ALL_FIELDS.map((field) => ({ ...field, amount: parseAmount(draft[field.key] ?? '') }))
    const invalid = amounts.find((field) => field.amount === null)
    if (invalid) {
      toast.error(`Confira "${invalid.label}": use um número a partir de zero, como 1500 ou 1.500,50.`)
      return
    }
    try {
      await save.mutateAsync(Object.fromEntries(amounts.map((x) => [x.key, x.amount])) as OperatingCostsRequest)
      toast.success('Custos salvos. Os cálculos dos planos já usam os novos números.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const group = (title: string, fields: CostField[]) => (
    <PortalDataCard title={title}>
      <div className="p-4 space-y-4">
        {fields.map((field) => (
          <PortalField key={field.key} label={field.label} hint={field.hint}>
            <PortalInput
              inputMode="decimal"
              value={draft[field.key] ?? ''}
              onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
            />
          </PortalField>
        ))}
      </div>
    </PortalDataCard>
  )

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Custos da operação"
        description="Valem para todos os planos. Mudou aqui, todos os cálculos de lucro mudam. Só a equipe vê."
      />
      <p className="text-xs text-text-muted">
        {saved.data.updatedAtUtc
          ? `Atualizados em ${dateTime(saved.data.updatedAtUtc)} por ${who(saved.data.updatedBy)}.`
          : 'Ainda com os números iniciais do sistema. Os custos fixos começam em zero até a equipe informar.'}
      </p>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          {group('Por cliente e por uso', PER_CUSTOMER)}
          {group('Fixos do mês', FIXED)}
        </div>
        <div className="space-y-6">
          {group('Sobre cada mensalidade', PER_PAYMENT)}
          {group('Vitrine', SITE)}
        </div>
      </div>
      <PortalActionButton variant="primary" onClick={() => void submit()} disabled={save.isPending}>
        Salvar custos
      </PortalActionButton>
    </div>
  )
}
