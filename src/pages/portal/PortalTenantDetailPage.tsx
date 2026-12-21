import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import InvoiceGrid from '../../components/portal/billing/InvoiceGrid'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import { PortalModalShell } from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import {
  actionLabel,
  currentYearMonth,
  date,
  dateTime,
  money,
  subscriptionStatus,
  tenantStatus,
} from '../../portal/format'
import {
  useInvoices,
  useOffers,
  useTenant,
  useTenantHistory,
  useTenantMutations,
} from '../../portal/query/hooks'

type TabId = 'overview' | 'offer' | 'invoices' | 'history'

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'offer', label: 'Oferta' },
  { id: 'invoices', label: 'Faturas' },
  { id: 'history', label: 'Histórico' },
]

type LifecycleAction = 'suspend' | 'reactivate'

export default function PortalTenantDetailPage() {
  const { tenantId = '' } = useParams()
  const toast = usePortalToast()
  const [tab, setTab] = useState<TabId>('overview')

  const detail = useTenant(tenantId)
  const history = useTenantHistory(tenantId)
  const invoices = useInvoices({ tenantId, page: 1, pageSize: 50 })
  const offers = useOffers()
  const actions = useTenantMutations(tenantId)

  const [lifecycle, setLifecycle] = useState<LifecycleAction | null>(null)
  const [reason, setReason] = useState('')
  const [offerOpen, setOfferOpen] = useState(false)
  const [offerId, setOfferId] = useState('')
  const [generateOpen, setGenerateOpen] = useState(false)
  const [competence, setCompetence] = useState(String(currentYearMonth()))

  if (!tenantId) {
    return <PortalErrorState message="Cliente não informado no endereço." />
  }

  const overview = detail.data?.overview
  const status = tenantStatus(overview?.status)
  const isSuspended = (overview?.status ?? '').toLowerCase() === 'suspended'
  const sellable = (offers.data ?? []).filter((o) => o.sellable)

  async function confirmLifecycle() {
    if (!lifecycle) return
    const text = reason.trim()
    if (text.length < 5) {
      toast.error('Escreva o motivo (pelo menos 5 caracteres).')
      return
    }
    try {
      if (lifecycle === 'suspend') {
        await actions.suspend.mutateAsync(text)
        toast.success('Cliente suspenso. Os membros dele passam a receber bloqueio.')
      } else {
        await actions.reactivate.mutateAsync(text)
        toast.success('Cliente reativado.')
      }
      setLifecycle(null)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirmOffer() {
    if (!offerId) {
      toast.error('Escolha uma oferta à venda.')
      return
    }
    try {
      await actions.activateOffer.mutateAsync(offerId)
      toast.success('Oferta ativada para o cliente.')
      setOfferOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirmGenerate() {
    const value = Number(competence)
    const month = value % 100
    if (!Number.isInteger(value) || value < 200001 || month < 1 || month > 12) {
      toast.error('Competência inválida. Use AAAAMM, por exemplo 202612.')
      return
    }
    try {
      await actions.generateInvoice.mutateAsync(value)
      toast.success('Fatura gerada.')
      setGenerateOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const lifecyclePending = actions.suspend.isPending || actions.reactivate.isPending

  return (
    <div className="space-y-6">
      <Link to="/app/tenants" className="text-sm text-data hover:underline inline-block mb-2">
        ← Voltar para Clientes
      </Link>

      <PortalPageHeader
        title={overview?.name || 'Cliente'}
        description={detail.data?.email ?? undefined}
        kicker="Cliente"
        actions={
          overview ? (
            <>
              <PortalActionButton onClick={() => void detail.refetch()} disabled={detail.isFetching}>
                Atualizar
              </PortalActionButton>
              <PortalActionButton
                onClick={() => {
                  setReason('')
                  setLifecycle(isSuspended ? 'reactivate' : 'suspend')
                }}
              >
                {isSuspended ? 'Reativar' : 'Suspender'}
              </PortalActionButton>
            </>
          ) : undefined
        }
      />

      {detail.isLoading ? (
        <PortalLoadingState label="Carregando cliente…" />
      ) : detail.isError || !overview ? (
        <PortalErrorState
          message={detail.isError ? errorMessage(detail.error) : 'Cliente não encontrado.'}
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2 border-b border-border pb-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-2 text-sm ${tab === t.id ? 'bg-bg-surface text-text-primary font-medium' : 'text-text-secondary hover:bg-bg-secondary'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'overview' ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <PortalDataCard title="Cadastro">
                <dl className="p-4 space-y-3 text-sm">
                  <Row label="Nome" value={overview.name || '—'} />
                  <Row label="E-mail do fundador" value={detail.data?.email || '—'} />
                  <Row label="CPF/CNPJ" value={detail.data?.cpfCnpj || '—'} />
                  <Row label="Cliente desde" value={date(detail.data?.createdAtUtc)} />
                  <div>
                    <dt className="text-text-muted text-xs">Status</dt>
                    <dd className="mt-1">
                      <PortalStatusBadge label={status.label} tone={status.tone} />
                    </dd>
                  </div>
                </dl>
              </PortalDataCard>
              <PortalDataCard title="Situação comercial">
                <dl className="p-4 space-y-3 text-sm">
                  <Row label="Oferta atual" value={overview.currentPlanName || 'Sem oferta'} />
                  <Row
                    label="Assinatura"
                    value={
                      overview.activeSubscription
                        ? `${subscriptionStatus(overview.activeSubscription.status).label} · ${date(overview.activeSubscription.startAtUtc)} até ${date(overview.activeSubscription.expiresAtUtc)}`
                        : 'Sem assinatura'
                    }
                  />
                  <Row
                    label="Faturas em aberto"
                    value={overview.billing.pendingInvoiceCount > 0 ? String(overview.billing.pendingInvoiceCount) : 'Nenhuma'}
                  />
                  <Row
                    label="Última fatura"
                    value={overview.billing.lastInvoiceId ? money(overview.billing.lastInvoiceAmount) : '—'}
                  />
                </dl>
              </PortalDataCard>
            </div>
          ) : null}

          {tab === 'offer' ? (
            <PortalDataCard title="Oferta contratada">
              <div className="p-4 space-y-4">
                <p className="text-sm text-text-secondary">
                  Oferta atual:{' '}
                  <span className="font-medium text-text-primary">{overview.currentPlanName || 'Sem oferta'}</span>
                </p>
                <p className="text-xs text-text-muted">
                  Trocar a oferta cria a assinatura na versão publicada e libera os módulos dela. Só ofertas à venda
                  aparecem na lista.
                </p>
                <PortalActionButton
                  variant="primary"
                  disabled={isSuspended}
                  onClick={() => {
                    setOfferId('')
                    setOfferOpen(true)
                  }}
                >
                  Trocar oferta
                </PortalActionButton>
                {isSuspended ? (
                  <p className="text-xs text-warning">Reative o cliente antes de trocar a oferta.</p>
                ) : null}
              </div>
            </PortalDataCard>
          ) : null}

          {tab === 'invoices' ? (
            <>
              <PortalPageToolbar
                primaryAction={
                  <PortalActionButton
                    variant="primary"
                    onClick={() => {
                      setCompetence(String(currentYearMonth()))
                      setGenerateOpen(true)
                    }}
                  >
                    Gerar fatura
                  </PortalActionButton>
                }
                secondaryActions={
                  <PortalActionButton onClick={() => void invoices.refetch()} disabled={invoices.isFetching}>
                    Atualizar lista
                  </PortalActionButton>
                }
              />
              {invoices.isError ? (
                <PortalErrorState message={errorMessage(invoices.error)} onRetry={() => void invoices.refetch()} />
              ) : (
                <PortalDataCard title="Faturas do cliente">
                  <InvoiceGrid
                    loading={invoices.isLoading}
                    rows={invoices.data?.items ?? []}
                    emptyMessage="Este cliente ainda não tem faturas."
                  />
                </PortalDataCard>
              )}
            </>
          ) : null}

          {tab === 'history' ? (
            history.isError ? (
              <PortalErrorState message={errorMessage(history.error)} onRetry={() => void history.refetch()} />
            ) : (
              <PortalDataCard title="Ações da equipe neste cliente">
                <PortalDataGrid
                  loading={history.isLoading}
                  rows={history.data ?? []}
                  rowKey={(a) => a.id}
                  emptyTitle="Nenhuma ação registrada"
                  emptyMessage="Suspensões, reativações e trocas de oferta aparecem aqui, com quem fez e o motivo."
                  columns={[
                    { id: 'when', header: 'Quando', render: (a) => dateTime(a.occurredAtUtc) },
                    { id: 'what', header: 'O quê', render: (a) => actionLabel(a.action) },
                    { id: 'reason', header: 'Motivo', render: (a) => a.reason || '—' },
                    { id: 'who', header: 'Quem', render: (a) => <span className="text-xs">{a.actor || '—'}</span> },
                  ]}
                />
              </PortalDataCard>
            )
          ) : null}
        </>
      )}

      <PortalModalShell
        open={lifecycle !== null}
        title={lifecycle === 'suspend' ? 'Suspender cliente' : 'Reativar cliente'}
        description={
          lifecycle === 'suspend'
            ? 'Os membros do cliente passam a receber bloqueio em toda chamada ao SaleFast até a reativação.'
            : 'Os membros do cliente voltam a usar o SaleFast.'
        }
        onClose={() => setLifecycle(null)}
        footer={
          <>
            <PortalActionButton onClick={() => setLifecycle(null)}>Cancelar</PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void confirmLifecycle()} disabled={lifecyclePending}>
              {lifecyclePending ? 'Aguarde…' : lifecycle === 'suspend' ? 'Suspender' : 'Reativar'}
            </PortalActionButton>
          </>
        }
      >
        <PortalField label="Motivo" hint="Fica no histórico do cliente. De 5 a 500 caracteres.">
          <PortalTextarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
        </PortalField>
      </PortalModalShell>

      <PortalModalShell
        open={offerOpen}
        title="Trocar oferta"
        onClose={() => setOfferOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setOfferOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void confirmOffer()}
              disabled={actions.activateOffer.isPending}
            >
              {actions.activateOffer.isPending ? 'Aguarde…' : 'Ativar oferta'}
            </PortalActionButton>
          </>
        }
      >
        {sellable.length === 0 && !offers.isLoading ? (
          <p className="text-sm text-text-secondary">
            Nenhuma oferta à venda. Publique uma oferta em{' '}
            <Link to="/app/offers" className="text-data underline">
              Ofertas
            </Link>
            .
          </p>
        ) : (
          <PortalField label="Oferta">
            <PortalSelect
              value={offerId}
              onChange={(e) => setOfferId(e.target.value)}
              options={[
                { value: '', label: offers.isLoading ? 'Carregando…' : 'Selecione…' },
                ...sellable.map((o) => ({
                  value: o.id,
                  label: `${o.name} · ${o.publishedVersion?.priceOnRequest ? 'sob consulta' : money(o.publishedVersion?.priceAmount)}/mês`,
                })),
              ]}
            />
          </PortalField>
        )}
      </PortalModalShell>

      <PortalModalShell
        open={generateOpen}
        title="Gerar fatura"
        description="Gera a fatura do mês a partir do uso registrado do cliente."
        onClose={() => setGenerateOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setGenerateOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void confirmGenerate()}
              disabled={actions.generateInvoice.isPending}
            >
              {actions.generateInvoice.isPending ? 'Aguarde…' : 'Gerar'}
            </PortalActionButton>
          </>
        }
      >
        <PortalField label="Competência (AAAAMM)">
          <PortalInput value={competence} onChange={(e) => setCompetence(e.target.value)} inputMode="numeric" maxLength={6} />
        </PortalField>
      </PortalModalShell>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-text-muted text-xs">{label}</dt>
      <dd className="font-medium text-text-primary break-all">{value}</dd>
    </div>
  )
}
