import { useState } from 'react'
import { errorMessage } from '../../../lib/api/apiError'
import type { Outage } from '../../../portal/api/schema'
import { brasiliaTime, duration, fromBrasilia, money, type Tone } from '../../../portal/format'
import { useOutageCredits, useOutageMutations, useOutages } from '../../../portal/query/hooks'
import { PortalStatusBadge } from '../data/PortalDataGrid'
import { PortalModalShell } from '../feedback/PortalConfirmDialog'
import { usePortalToast } from '../feedback/PortalToastProvider'
import { PortalActionButton } from '../layout/PortalPageToolbar'
import { PortalDataCard } from '../ui'
import OutageForm, { emptyOutage, outageError, type OutageDraft } from './OutageForm'

const STATUS: Record<Outage['status'], { label: string; tone: Tone }> = {
  proposed: { label: 'Esperando aprovação', tone: 'warning' },
  approved: { label: 'Desconto aprovado', tone: 'success' },
  refused: { label: 'Sem desconto', tone: 'muted' },
}

const minutesOf = ({ startUtc, endUtc }: Outage) => Math.round((Date.parse(endUtc) - Date.parse(startUtc)) / 60_000)

/** O sistema ficou fora do ar por falha nossa: a equipe registra, confere quanto cada cliente ganha e aprova o desconto. */
export default function OutagesPanel() {
  const toast = usePortalToast()
  const outages = useOutages()
  const { propose, decide } = useOutageMutations()
  const [draft, setDraft] = useState<OutageDraft | null>(null)
  const [open, setOpen] = useState<Outage | null>(null)
  const credits = useOutageCredits(open?.id)
  const total = (credits.data ?? []).reduce((sum, c) => sum + c.amount, 0)

  if (!outages.data) return null

  async function register() {
    if (!draft) return
    try {
      const created = await propose.mutateAsync({
        start: fromBrasilia(draft.start),
        end: fromBrasilia(draft.end),
        tenantId: draft.tenant?.id ?? null,
        description: draft.description.trim(),
      })
      setDraft(null)
      setOpen(created)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function answer(approve: boolean) {
    if (!open) return
    try {
      await decide.mutateAsync({ outageId: open.id, approve })
      toast.success(approve ? 'Desconto aprovado. Sai na próxima cobrança de cada cliente.' : 'Registrado sem desconto.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
    setOpen(null)
  }

  return (
    <PortalDataCard title="Sistema fora do ar">
      <div className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-text-secondary">
          Quando o sistema para por falha nossa, cada minuto vira desconto na próxima cobrança. Parada da Meta ou do WhatsApp não entra.
        </p>
        <div className="shrink-0">
          <PortalActionButton onClick={() => setDraft(emptyOutage)}>Registrar parada</PortalActionButton>
        </div>
      </div>
      {outages.data.length > 0 ? (
        <ul className="max-h-96 divide-y divide-border overflow-y-auto border-t border-border">
          {outages.data.map((outage) => (
            <li key={outage.id} className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-text-primary">
                  {duration(minutesOf(outage))} · {outage.tenantId ? outage.tenantName || 'Um cliente' : 'Todos os clientes'}
                </p>
                <p className="mt-1 break-words text-text-secondary">{outage.description}</p>
                <p className="mt-1 text-xs text-text-muted">
                  De {brasiliaTime(outage.startUtc)} a {brasiliaTime(outage.endUtc)}, hora de Brasília
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <PortalStatusBadge {...STATUS[outage.status]} />
                {outage.status === 'refused' ? null : (
                  <PortalActionButton variant={outage.status === 'proposed' ? 'primary' : undefined} onClick={() => setOpen(outage)}>
                    {outage.status === 'proposed' ? 'Conferir e aprovar' : 'Ver descontos'}
                  </PortalActionButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <PortalModalShell
        open={draft !== null}
        title="Registrar parada"
        description="Registrar não dá desconto a ninguém. Você confere os valores e aprova em seguida."
        onClose={() => !propose.isPending && setDraft(null)}
        footer={
          <>
            <PortalActionButton onClick={() => setDraft(null)} disabled={propose.isPending}>
              Voltar
            </PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void register()}
              disabled={propose.isPending || !draft || outageError(draft) !== undefined}
            >
              {propose.isPending ? 'Aguarde…' : 'Registrar e ver os descontos'}
            </PortalActionButton>
          </>
        }
      >
        {draft ? <OutageForm draft={draft} onChange={setDraft} /> : null}
      </PortalModalShell>

      <PortalModalShell
        open={open !== null}
        title={open?.status === 'approved' ? 'Descontos desta parada' : 'Conferir e aprovar o desconto'}
        description={open ? `${duration(minutesOf(open))} fora do ar. ${open.description}` : undefined}
        onClose={() => !decide.isPending && setOpen(null)}
        footer={
          open?.status === 'proposed' ? (
            <div className="flex flex-wrap justify-end gap-2">
              <PortalActionButton onClick={() => setOpen(null)} disabled={decide.isPending}>
                Decidir depois
              </PortalActionButton>
              <PortalActionButton onClick={() => void answer(false)} disabled={decide.isPending}>
                Não dar desconto
              </PortalActionButton>
              <PortalActionButton
                variant="primary"
                onClick={() => void answer(true)}
                disabled={decide.isPending || !credits.data?.length || credits.isFetching}
              >
                {decide.isPending ? 'Aguarde…' : `Aprovar ${money(total)}`}
              </PortalActionButton>
            </div>
          ) : (
            <PortalActionButton onClick={() => setOpen(null)}>Fechar</PortalActionButton>
          )
        }
      >
        {credits.isError ? (
          <p className="text-sm text-warning">{errorMessage(credits.error)}</p>
        ) : !credits.data ? (
          <p className="text-sm text-text-muted">Calculando…</p>
        ) : credits.data.length === 0 ? (
          <p className="text-sm text-text-secondary">Ninguém ganha desconto: nenhum cliente tinha dias pagos nesse horário.</p>
        ) : (
          <div className="space-y-3 text-sm">
            <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border">
              {credits.data.map((credit) => (
                <li key={credit.tenantId} className="flex items-start justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 break-words text-text-primary">
                    {credit.tenantName || 'Cliente sem nome'}
                    <span className="block text-xs text-text-muted">{duration(credit.minutes)}</span>
                  </span>
                  <span className="shrink-0 text-text-primary">{money(credit.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between gap-3 px-3 font-semibold text-text-primary">
              <span>{credits.data.length === 1 ? '1 cliente' : `${credits.data.length} clientes`}</span>
              <span>{money(total)}</span>
            </p>
            {open?.status === 'proposed' ? (
              <p className="text-text-secondary">
                A conta é a mensalidade paga, dividida pelos minutos do período, vezes os minutos parados. Cada cliente recebe um aviso, e o desconto
                sai na próxima cobrança. Aprovar não dá para desfazer.
              </p>
            ) : null}
          </div>
        )}
      </PortalModalShell>
    </PortalDataCard>
  )
}
