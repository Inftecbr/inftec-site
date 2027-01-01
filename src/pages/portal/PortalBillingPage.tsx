import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BillingAlertPanel from '../../components/portal/billing/BillingAlertPanel'
import InvoiceGrid from '../../components/portal/billing/InvoiceGrid'
import OutagesPanel from '../../components/portal/billing/OutagesPanel'
import PaymentFormRequests from '../../components/portal/billing/PaymentFormRequests'
import PortalPagination from '../../components/portal/data/PortalPagination'
import { PortalInput, PortalSelect } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { InvoiceSituation } from '../../portal/api/schema'
import { money } from '../../portal/format'
import { useInvoices } from '../../portal/query/hooks'

const PAGE_SIZE = 25

const SITUATIONS = [
  { value: '', label: 'Todas as situações' },
  { value: 'pending', label: 'Em aberto' },
  { value: 'overdue', label: 'Vencidas' },
  { value: 'paid', label: 'Pagas' },
  { value: 'cancelled', label: 'Canceladas' },
]

function parseSituation(value: string | null): InvoiceSituation | undefined {
  return value === 'pending' || value === 'overdue' || value === 'paid' || value === 'cancelled' ? value : undefined
}

/** "2026-12" (input month) ⇄ 202612. */
function toYearMonth(value: string): number | undefined {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  return match ? Number(match[1]) * 100 + Number(match[2]) : undefined
}

export default function PortalBillingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const situation = parseSituation(searchParams.get('situation'))
  const [month, setMonth] = useState('')
  const [page, setPage] = useState(1)

  const invoices = useInvoices({ situation, yearMonth: toYearMonth(month), page, pageSize: PAGE_SIZE })
  const totals = invoices.data?.totals

  function changeSituation(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('situation', value)
    else next.delete('situation')
    setSearchParams(next, { replace: true })
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Cobrança"
        description="Faturas de todos os clientes. Gerar fatura fica na ficha de cada cliente; a baixa manual é só para pagamento que entrou fora do Asaas."
        actions={
          <PortalActionButton onClick={() => void invoices.refetch()} disabled={invoices.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      <PaymentFormRequests />
      <OutagesPanel />

      <div className="grid gap-4 sm:grid-cols-3">
        <Total label="Em aberto" count={totals?.pendingCount} amount={totals?.pendingAmount} loading={invoices.isLoading} />
        <Total
          label="Vencidas"
          count={totals?.overdueCount}
          amount={totals?.overdueAmount}
          loading={invoices.isLoading}
          warning={(totals?.overdueCount ?? 0) > 0}
        />
        <Total label="Recebidas" count={totals?.paidCount} amount={totals?.paidAmount} loading={invoices.isLoading} />
      </div>
      <p className="text-xs text-text-muted -mt-3">
        Os totais seguem o mês escolhido, sem o filtro de situação.
      </p>

      <PortalPageToolbar
        secondaryActions={
          <div className="flex flex-wrap gap-2">
            <div className="w-44">
              <PortalInput
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value)
                  setPage(1)
                }}
                aria-label="Competência"
              />
            </div>
            <div className="w-48">
              <PortalSelect
                value={situation ?? ''}
                onChange={(e) => changeSituation(e.target.value)}
                options={SITUATIONS}
                aria-label="Situação"
              />
            </div>
          </div>
        }
      />

      {invoices.isError ? (
        <PortalErrorState message={errorMessage(invoices.error)} onRetry={() => void invoices.refetch()} />
      ) : (
        <PortalDataCard title="Faturas">
          <InvoiceGrid
            showTenant
            loading={invoices.isLoading}
            rows={invoices.data?.items ?? []}
            emptyMessage={situation || month ? 'Nenhuma fatura neste recorte.' : 'Ainda não há faturas.'}
          />
          <PortalPagination
            page={page}
            pageSize={PAGE_SIZE}
            total={invoices.data?.total ?? 0}
            onPageChange={setPage}
            disabled={invoices.isFetching}
          />
        </PortalDataCard>
      )}

      <BillingAlertPanel />
    </div>
  )
}

function Total({
  label,
  count,
  amount,
  loading,
  warning,
}: {
  label: string
  count?: number
  amount?: number
  loading?: boolean
  warning?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-bg-secondary/60 p-5">
      <p className="text-xs uppercase tracking-wide text-text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${warning ? 'text-warning' : 'text-text-primary'}`}>
        {loading ? '…' : money(amount ?? 0)}
      </p>
      <p className="mt-1 text-xs text-text-muted">{loading ? '' : `${count ?? 0} fatura(s)`}</p>
    </div>
  )
}
