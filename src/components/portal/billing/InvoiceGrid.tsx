import { useState } from 'react'
import { Link } from 'react-router-dom'
import PortalDataGrid, { PortalStatusBadge } from '../data/PortalDataGrid'
import { PortalModalShell } from '../feedback/PortalConfirmDialog'
import { usePortalToast } from '../feedback/PortalToastProvider'
import { PortalField, PortalInput } from '../forms/PortalFormFields'
import { PortalActionButton } from '../layout/PortalPageToolbar'
import { errorMessage } from '../../../lib/api/apiError'
import type { InvoiceRow } from '../../../portal/api/schema'
import { date, invoiceSituation, money, yearMonth } from '../../../portal/format'
import { useMarkInvoicePaid } from '../../../portal/query/hooks'

/** Lista de faturas usada na tela Cobrança e na ficha do cliente. Baixa interna pede referência. */
export default function InvoiceGrid({
  rows,
  loading,
  showTenant,
  emptyMessage,
}: {
  rows: InvoiceRow[]
  loading?: boolean
  showTenant?: boolean
  emptyMessage: string
}) {
  const toast = usePortalToast()
  const markPaid = useMarkInvoicePaid()
  const [paying, setPaying] = useState<InvoiceRow | null>(null)
  const [reference, setReference] = useState('')

  async function confirmPaid() {
    if (!paying) return
    try {
      await markPaid.mutateAsync({ tenantId: paying.tenantId, invoiceId: paying.id, externalReference: reference.trim() })
      toast.success('Baixa registrada.')
      setPaying(null)
    } catch (e) {
      toast.error(errorMessage(e, 'Falha ao dar baixa.'))
    }
  }

  return (
    <>
      <PortalDataGrid
        loading={loading}
        rows={rows}
        rowKey={(i) => i.id}
        emptyTitle="Nenhuma fatura"
        emptyMessage={emptyMessage}
        columns={[
          ...(showTenant
            ? [
                {
                  id: 'tenant',
                  header: 'Cliente',
                  render: (i: InvoiceRow) => (
                    <Link to={`/app/tenants/${encodeURIComponent(i.tenantId)}`} className="text-data hover:underline">
                      {i.tenantName || 'Cliente'}
                    </Link>
                  ),
                },
              ]
            : []),
          { id: 'month', header: 'Competência', render: (i) => yearMonth(i.billingYearMonth) },
          {
            id: 'amount',
            header: 'Valor',
            render: (i) => (
              <>
                {money(i.amount)}
                {(i.items ?? []).map((item) => (
                  <span key={item.feature} className="block text-xs text-text-muted">
                    {item.description}
                    {item.quantity > 1 ? ` (${item.quantity})` : ''}: {money(item.amount)}
                  </span>
                ))}
              </>
            ),
          },
          {
            id: 'situation',
            header: 'Situação',
            render: (i) => {
              const s = invoiceSituation(i.situation)
              return <PortalStatusBadge label={s.label} tone={s.tone} />
            },
          },
          { id: 'due', header: 'Vencimento', render: (i) => date(i.dueAtUtc) },
          { id: 'paid', header: 'Pagamento', render: (i) => date(i.paidAtUtc) },
        ]}
        actions={(i) => (
          <div className="flex flex-wrap gap-2 justify-end">
            {i.paymentLink ? (
              <a
                href={i.paymentLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary hover:bg-bg-secondary"
              >
                Link
              </a>
            ) : null}
            {i.situation === 'pending' || i.situation === 'overdue' ? (
              <PortalActionButton
                onClick={() => {
                  setReference('')
                  setPaying(i)
                }}
              >
                Dar baixa
              </PortalActionButton>
            ) : null}
          </div>
        )}
      />

      <PortalModalShell
        open={paying !== null}
        title="Dar baixa manual"
        description={
          paying
            ? `${paying.tenantName || 'Cliente'} · ${yearMonth(paying.billingYearMonth)} · ${money(paying.amount)}. Use só quando o pagamento entrou fora do Asaas.`
            : undefined
        }
        onClose={() => setPaying(null)}
        footer={
          <>
            <PortalActionButton onClick={() => setPaying(null)}>Cancelar</PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void confirmPaid()} disabled={markPaid.isPending}>
              {markPaid.isPending ? 'Aguarde…' : 'Confirmar baixa'}
            </PortalActionButton>
          </>
        }
      >
        <PortalField label="Referência do pagamento" hint="Ex.: id do PIX ou da transferência. Opcional.">
          <PortalInput value={reference} onChange={(e) => setReference(e.target.value)} maxLength={200} />
        </PortalField>
      </PortalModalShell>
    </>
  )
}
