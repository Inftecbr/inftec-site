import { useState } from 'react'
import { errorMessage } from '../../../lib/api/apiError'
import type { Refund, RefundableInvoice } from '../../../portal/api/schema'
import { brasiliaTime, money, parseAmount, type Tone } from '../../../portal/format'
import { useRefundMutations, useTenantRefunds } from '../../../portal/query/hooks'
import { PortalStatusBadge } from '../data/PortalDataGrid'
import { PortalModalShell } from '../feedback/PortalConfirmDialog'
import { usePortalToast } from '../feedback/PortalToastProvider'
import { PortalField, PortalInput, PortalTextarea } from '../forms/PortalFormFields'
import { PortalActionButton } from '../layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState } from '../ui'

const MAX_REASON = 500
const MIN_REASON = 5

const STATUS: Record<Refund['status'], { label: string; tone: Tone }> = {
  pending: { label: 'Na fila', tone: 'data' },
  awaitingApproval: { label: 'Falta autorizar', tone: 'warning' },
  accepted: { label: 'A caminho', tone: 'data' },
  done: { label: 'Devolvida', tone: 'success' },
  manual: { label: 'Falta transferir', tone: 'warning' },
}

const NEXT_STEP: Partial<Record<Refund['status'], string>> = {
  pending: 'Será pedida ao meio de pagamento em instantes. Se ele recusar, tentamos de novo a cada hora: parte de um pagamento no cartão só volta a partir do dia seguinte.',
  accepted: 'O meio de pagamento aceitou, e o cliente já foi avisado. No cartão, o valor aparece em uma das próximas faturas.',
}

const KIND: Record<Refund['kind'], string> = {
  earlyEnd: 'Dias não usados no cancelamento',
  daysPaidTwice: 'Dias pagos duas vezes',
  paidTwice: 'Fatura paga duas vezes',
  ourFailure: 'Falha nossa',
}

function amountError(text: string, left: number): string | undefined {
  if (!text.trim()) return undefined
  const value = parseAmount(text)
  if (!value || Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) return 'Escreva um valor como 150 ou 150,50.'
  return value > left ? `O máximo desta fatura é ${money(left)}.` : undefined
}

type Draft = { invoice: RefundableInvoice; requestId: string; amount: string; reason: string; checking: boolean }

type Confirmation = { title: string; text: string; button: string; run: () => Promise<unknown>; done: string }

/** Devolver parte ou tudo de uma fatura paga, quando a falha é nossa. */
export default function TenantRefundsPanel({ tenantId }: { tenantId: string }) {
  const toast = usePortalToast()
  const state = useTenantRefunds(tenantId)
  const { refund, markMade, payOutCredit } = useRefundMutations(tenantId)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const working = refund.isPending || markMade.isPending || payOutCredit.isPending

  if (state.isError) return <PortalErrorState message={errorMessage(state.error)} onRetry={() => void state.refetch()} />
  if (!state.data) return null
  const { invoices, refunds, credit } = state.data
  const refundable = invoices.filter((i) => i.left > 0)
  const invoiceName = (id: string) => invoices.find((i) => i.id === id)?.description

  const edit = (change: Partial<Draft>) => setDraft((d) => d && { ...d, ...change })
  const ready =
    draft !== null && parseAmount(draft.amount) !== null && !amountError(draft.amount, draft.invoice.left) && draft.reason.trim().length >= MIN_REASON

  async function sendRefund() {
    if (!draft) return
    try {
      await refund.mutateAsync({
        requestId: draft.requestId,
        invoiceId: draft.invoice.id,
        amount: parseAmount(draft.amount) ?? 0,
        reason: draft.reason.trim(),
      })
      toast.success('Devolução registrada. O cliente é avisado quando o meio de pagamento aceitar.')
      setDraft(null)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirm() {
    if (!confirmation) return
    try {
      await confirmation.run()
      toast.success(confirmation.done)
    } catch (e) {
      toast.error(errorMessage(e))
    }
    setConfirmation(null)
  }

  function askPayOut() {
    const requestId = crypto.randomUUID()
    setConfirmation({
      title: 'Devolver o desconto em dinheiro',
      text: `O cliente recebe ${money(credit)} de volta, e a próxima cobrança vem sem esse desconto. Use só quando o cliente pedir.`,
      button: `Devolver ${money(credit)}`,
      run: () => payOutCredit.mutateAsync(requestId),
      done: 'Devolução registrada.',
    })
  }

  const askMade = (r: Refund) =>
    setConfirmation({
      title: 'Registrar a transferência',
      text: `Confirme só depois de transferir ${money(r.amount)} para o cliente. Este registro não envia dinheiro e não dá para desfazer.`,
      button: 'Já transferi',
      run: () => markMade.mutateAsync(r.id),
      done: 'Transferência registrada.',
    })

  return (
    <>
      {credit > 0 ? (
        <PortalDataCard title="Desconto guardado">
          <div className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-text-secondary">
              <strong className="text-text-primary">{money(credit)}</strong> por sistema fora do ar. Sai sozinho na próxima cobrança.
            </p>
            <PortalActionButton onClick={askPayOut}>Devolver em dinheiro</PortalActionButton>
          </div>
        </PortalDataCard>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <PortalDataCard title="Devolver dinheiro">
          {refundable.length === 0 ? (
            <p className="p-4 text-sm text-text-muted">Nenhuma fatura paga com valor para devolver.</p>
          ) : (
            <ul className="divide-y divide-border">
              {refundable.map((invoice) => (
                <li key={invoice.id} className="flex items-start justify-between gap-3 p-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary">
                      {money(invoice.amount)} · {invoice.description}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      Paga em {brasiliaTime(invoice.paidAtUtc)}
                      {invoice.left < invoice.amount ? `. Ainda dá para devolver ${money(invoice.left)}` : ''}
                    </p>
                  </div>
                  <PortalActionButton
                    onClick={() =>
                      setDraft({ invoice, requestId: crypto.randomUUID(), amount: '', reason: '', checking: false })
                    }
                  >
                    Devolver
                  </PortalActionButton>
                </li>
              ))}
            </ul>
          )}
        </PortalDataCard>

        <PortalDataCard title="Devoluções deste cliente">
          {refunds.length === 0 ? (
            <p className="p-4 text-sm text-text-muted">Nenhuma devolução até hoje.</p>
          ) : (
            <ul className="divide-y divide-border">
              {refunds.map((r) => (
                <li key={r.id} className="space-y-1 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-text-primary">
                      {money(r.amount)} · {KIND[r.kind]}
                    </p>
                    <PortalStatusBadge {...STATUS[r.status]} />
                  </div>
                  <p className="break-words text-text-secondary">{r.reason}</p>
                  <p className="text-xs text-text-muted">
                    {invoiceName(r.invoiceId) ? `${invoiceName(r.invoiceId)}. ` : ''}
                    Pedida em {brasiliaTime(r.requestedAtUtc)} {r.byStaff ? 'pela equipe' : 'pelo sistema'}
                    {r.doneAtUtc ? `, feita em ${brasiliaTime(r.doneAtUtc)}` : ''}
                  </p>
                  {NEXT_STEP[r.status] ? <p className="text-xs text-text-muted">{NEXT_STEP[r.status]}</p> : null}
                  {r.status === 'awaitingApproval' ? (
                    <p className="pt-1 text-xs text-warning">
                      O dinheiro ainda não saiu. Quem administra a conta precisa entrar no painel do Asaas e autorizar esta devolução. O cliente só é avisado
                      depois disso.
                    </p>
                  ) : null}
                  {r.status === 'manual' ? (
                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-warning">Este pagamento não volta sozinho. Transfira para o cliente e registre aqui.</p>
                      <div className="shrink-0">
                        <PortalActionButton onClick={() => askMade(r)}>Já transferi</PortalActionButton>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </PortalDataCard>
      </div>

      <PortalModalShell
        open={draft !== null}
        title={draft?.checking ? 'Confira antes de devolver' : 'Devolver dinheiro'}
        description={draft ? `${draft.invoice.description}, ${money(draft.invoice.amount)}, paga em ${brasiliaTime(draft.invoice.paidAtUtc)}.` : undefined}
        onClose={() => !working && setDraft(null)}
        footer={
          <>
            <PortalActionButton onClick={() => (draft?.checking ? edit({ checking: false }) : setDraft(null))} disabled={working}>
              Voltar
            </PortalActionButton>
            <PortalActionButton
              variant="primary"
              disabled={!ready || working}
              onClick={() => (draft?.checking ? void sendRefund() : edit({ checking: true }))}
            >
              {working ? 'Aguarde…' : draft?.checking ? `Devolver ${money(parseAmount(draft.amount))}` : 'Continuar'}
            </PortalActionButton>
          </>
        }
      >
        {draft?.checking ? (
          <div className="space-y-3 text-sm text-text-secondary">
            <p>
              O cliente recebe <strong className="text-text-primary">{money(parseAmount(draft.amount))}</strong> de volta e um aviso com este motivo:
            </p>
            <p className="break-words text-text-primary">“{draft.reason.trim()}”</p>
            <p>
              O cartão volta sozinho para quem pagou. No Pix, o Asaas pode pedir que a equipe autorize no painel dele. Boleto não volta: a equipe transfere e
              registra aqui. O acesso do cliente não muda. Não dá
              para desfazer.
            </p>
          </div>
        ) : draft ? (
          <div className="space-y-4">
            <PortalField
              label="Valor a devolver (R$)"
              hint={`Até ${money(draft.invoice.left)}, o que ainda pode ser devolvido desta fatura.`}
              error={amountError(draft.amount, draft.invoice.left)}
            >
              <PortalInput inputMode="decimal" value={draft.amount} onChange={(e) => edit({ amount: e.target.value })} />
            </PortalField>
            <PortalActionButton onClick={() => edit({ amount: draft.invoice.left.toFixed(2).replace('.', ',') })}>
              Devolver tudo ({money(draft.invoice.left)})
            </PortalActionButton>
            <PortalField label="O que aconteceu" hint={`O cliente vai ler. De ${MIN_REASON} a ${MAX_REASON} letras.`}>
              <PortalTextarea value={draft.reason} onChange={(e) => edit({ reason: e.target.value })} rows={3} maxLength={MAX_REASON} />
            </PortalField>
          </div>
        ) : null}
      </PortalModalShell>

      <PortalModalShell
        open={confirmation !== null}
        title={confirmation?.title ?? ''}
        onClose={() => !working && setConfirmation(null)}
        footer={
          <>
            <PortalActionButton onClick={() => setConfirmation(null)} disabled={working}>
              Voltar
            </PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void confirm()} disabled={working}>
              {working ? 'Aguarde…' : confirmation?.button}
            </PortalActionButton>
          </>
        }
      >
        <p className="text-sm text-text-secondary">{confirmation?.text}</p>
      </PortalModalShell>
    </>
  )
}
