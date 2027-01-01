import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../../../lib/api/apiError'
import type { PaymentFormRequest } from '../../../portal/api/schema'
import { dateTime } from '../../../portal/format'
import { useDecidePaymentFormRequest, usePaymentFormRequests } from '../../../portal/query/hooks'
import { PortalModalShell } from '../feedback/PortalConfirmDialog'
import { usePortalToast } from '../feedback/PortalToastProvider'
import { PortalField, PortalTextarea } from '../forms/PortalFormFields'
import { PortalActionButton } from '../layout/PortalPageToolbar'
import { PortalDataCard } from '../ui'

const MAX_NOTE = 500

const describeChange = ({ to }: PaymentFormRequest) =>
  to === 'card' ? 'Do Pix ou boleto para o cartão' : 'Do cartão para o Pix ou boleto'

const describeEffect = ({ to }: PaymentFormRequest) =>
  to === 'card'
    ? 'O cliente cadastra o cartão. A primeira mensalidade só é cobrada quando o pacote já pago acabar.'
    : 'O cliente compra um pacote de 30 dias, que se soma aos dias já pagos. Quando o pagamento cair, o cartão é apagado.'

/** Cada cliente troca a forma de pagamento uma vez por mês; outra troca no mesmo mês espera a resposta da equipe. */
export default function PaymentFormRequests() {
  const toast = usePortalToast()
  const requests = usePaymentFormRequests()
  const decide = useDecidePaymentFormRequest()
  const [open, setOpen] = useState<{ request: PaymentFormRequest; approve: boolean } | null>(null)
  const [note, setNote] = useState('')

  if (!requests.data?.length) return null

  function start(request: PaymentFormRequest, approve: boolean) {
    setNote('')
    setOpen({ request, approve })
  }

  async function confirm() {
    if (!open) return
    const text = note.trim()
    if (!open.approve && !text) {
      toast.error('Escreva o motivo da recusa. O cliente vai ler.')
      return
    }
    try {
      await decide.mutateAsync({ tenantId: open.request.tenantId, requestId: open.request.id, approve: open.approve, note: text })
      toast.success(open.approve ? 'Pedido aprovado. O cliente foi avisado e já pode trocar.' : 'Pedido recusado. O cliente foi avisado.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
    setOpen(null)
  }

  return (
    <PortalDataCard title="Pedidos para trocar a forma de pagamento">
      <ul className="divide-y divide-border">
        {requests.data.map((request) => (
          <li key={request.id} className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <Link to={`/app/tenants/${request.tenantId}`} className="font-medium text-data hover:underline">
                {request.tenantName || 'Cliente sem nome'}
              </Link>
              <p className="mt-1 text-text-secondary">{describeChange(request)}</p>
              <p className="mt-1 break-words text-text-primary">“{request.reason}”</p>
              <p className="mt-1 text-xs text-text-muted">Pedido em {dateTime(request.requestedAtUtc)}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <PortalActionButton onClick={() => start(request, false)}>Recusar</PortalActionButton>
              <PortalActionButton variant="primary" onClick={() => start(request, true)}>
                Aprovar
              </PortalActionButton>
            </div>
          </li>
        ))}
      </ul>
      <PortalModalShell
        open={open !== null}
        title={open?.approve ? 'Aprovar mais uma troca' : 'Recusar o pedido'}
        description={
          open?.approve
            ? `${describeEffect(open.request)} A aprovação vale para uma troca, até o fim deste mês.`
            : 'A forma de pagamento do cliente continua a mesma. Ele recebe um aviso e lê o motivo na tela dele.'
        }
        onClose={() => setOpen(null)}
        footer={
          <>
            <PortalActionButton onClick={() => setOpen(null)} disabled={decide.isPending}>
              Voltar
            </PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void confirm()} disabled={decide.isPending}>
              {decide.isPending ? 'Aguarde…' : open?.approve ? 'Aprovar' : 'Recusar'}
            </PortalActionButton>
          </>
        }
      >
        {open && !open.approve ? (
          <PortalField label="Motivo da recusa">
            <PortalTextarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={MAX_NOTE} />
          </PortalField>
        ) : null}
      </PortalModalShell>
    </PortalDataCard>
  )
}
