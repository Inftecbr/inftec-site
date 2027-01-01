import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import InvoiceGrid from '../../components/portal/billing/InvoiceGrid'
import TenantRefundsPanel from '../../components/portal/billing/TenantRefundsPanel'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import { PortalModalShell } from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import WhatsAppNumbersChoice from '../../components/portal/tenants/WhatsAppNumbersChoice'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { WhatsAppNumbersOverPlan } from '../../portal/api/schema'
import { decisionFrom, numbersOverPlan, type NumberAnswers } from '../../portal/whatsAppNumbers'
import {
  actionLabel,
  courtesyState,
  currentYearMonth,
  date,
  dateTime,
  money,
  optionalModuleState,
  sitePlanState,
  subscriptionPeriod,
  subscriptionStatus,
  tenantStatus,
  who,
} from '../../portal/format'
import {
  useInvoices,
  useOffers,
  useTenant,
  useTenantCourtesy,
  useTenantHistory,
  useTenantMutations,
  useTenantOptionalModules,
  useTenantSitePlan,
} from '../../portal/query/hooks'

type TabId = 'overview' | 'offer' | 'courtesy' | 'invoices' | 'history'

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'offer', label: 'Plano' },
  { id: 'courtesy', label: 'Cortesia' },
  { id: 'invoices', label: 'Faturas' },
  { id: 'history', label: 'Histórico' },
]

type LifecycleAction = 'suspend' | 'reactivate'

/** Data (AAAA-MM-DD) daqui a N dias, no fuso do navegador. */
function dateInDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const MAX_COURTESY_DAYS = 365

export default function PortalTenantDetailPage() {
  const { tenantId = '' } = useParams()
  const toast = usePortalToast()
  const [tab, setTab] = useState<TabId>('overview')

  const detail = useTenant(tenantId)
  const history = useTenantHistory(tenantId)
  const courtesy = useTenantCourtesy(tenantId)
  const optional = useTenantOptionalModules(tenantId)
  const site = useTenantSitePlan(tenantId)
  const invoices = useInvoices({ tenantId, page: 1, pageSize: 50 })
  const offers = useOffers()
  const actions = useTenantMutations(tenantId)

  const [lifecycle, setLifecycle] = useState<LifecycleAction | null>(null)
  const [reason, setReason] = useState('')
  const [offerOpen, setOfferOpen] = useState(false)
  const [offerId, setOfferId] = useState('')
  /** O cliente usa mais números de WhatsApp do que o plano escolhido inclui. */
  const [numbersOver, setNumbersOver] = useState<WhatsAppNumbersOverPlan | null>(null)
  const [numberAnswers, setNumberAnswers] = useState<NumberAnswers>({})
  const [generateOpen, setGenerateOpen] = useState(false)
  const [courtesyOpen, setCourtesyOpen] = useState(false)
  const [courtesyOfferId, setCourtesyOfferId] = useState('')
  const [courtesyEnd, setCourtesyEnd] = useState(dateInDays(30))
  const [courtesyReason, setCourtesyReason] = useState('')
  const [revokeOpen, setRevokeOpen] = useState(false)
  const [revokeReason, setRevokeReason] = useState('')
  const [competence, setCompetence] = useState(String(currentYearMonth()))

  if (!tenantId) {
    return <PortalErrorState message="Cliente não informado no endereço." />
  }

  const overview = detail.data?.overview
  const status = tenantStatus(overview?.status)
  const turningOff = optional.data?.modules?.find((x) => x.state === 'turning_off')
  const isSuspended = (overview?.status ?? '').toLowerCase() === 'suspended'
  const sellable = (offers.data ?? []).filter((o) => o.sellable)
  const hasPaidPlan = (overview?.activeSubscription?.status ?? '').toLowerCase() === 'active'
  const offerName = (id: string) => (offers.data ?? []).find((o) => o.id === id)?.name || 'Plano'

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

  function chooseOffer(id: string) {
    setOfferId(id)
    setNumbersOver(null)
    setNumberAnswers({})
  }

  async function confirmOffer() {
    if (!offerId) {
      toast.error('Escolha um plano à venda.')
      return
    }
    const decision = numbersOver ? decisionFrom(numbersOver, numberAnswers) : null
    if (decision && 'error' in decision) {
      toast.error(decision.error)
      return
    }
    try {
      await actions.activateOffer.mutateAsync({ planId: offerId, ...decision })
      toast.success('Plano ativado para o cliente.')
      setOfferOpen(false)
    } catch (e) {
      const over = numbersOverPlan(e)
      if (!over) {
        toast.error(errorMessage(e))
        return
      }
      // Os números podem ter mudado desde a última resposta: a escolha recomeça com a lista atual.
      setNumbersOver(over)
      setNumberAnswers({})
    }
  }

  async function confirmCourtesy() {
    const text = courtesyReason.trim()
    if (!courtesyOfferId) {
      toast.error('Escolha o plano da cortesia.')
      return
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(courtesyEnd) || courtesyEnd <= dateInDays(0)) {
      toast.error('A data de fim precisa ser depois de hoje.')
      return
    }
    if (courtesyEnd > dateInDays(MAX_COURTESY_DAYS)) {
      toast.error(`A cortesia pode durar no máximo ${MAX_COURTESY_DAYS} dias.`)
      return
    }
    if (text.length < 5) {
      toast.error('Escreva o motivo (pelo menos 5 caracteres).')
      return
    }
    try {
      // Termina no fim do dia escolhido, no fuso de quem concedeu.
      const endsAtUtc = new Date(`${courtesyEnd}T23:59:59`).toISOString()
      await actions.grantCourtesy.mutateAsync({ offerId: courtesyOfferId, endsAtUtc, reason: text })
      toast.success('Cortesia concedida. Os módulos do plano já estão liberados.')
      setCourtesyOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirmRevoke() {
    const text = revokeReason.trim()
    if (text.length < 5) {
      toast.error('Escreva o motivo (pelo menos 5 caracteres).')
      return
    }
    try {
      await actions.revokeCourtesy.mutateAsync(text)
      toast.success('Cortesia encerrada. Os módulos foram desligados.')
      setRevokeOpen(false)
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
                  <Row label="Plano atual" value={overview.currentPlanName || 'Sem plano'} />
                  <Row
                    label="Assinatura"
                    value={
                      overview.activeSubscription
                        ? `${subscriptionStatus(overview.activeSubscription.status).label} · desde ${date(overview.activeSubscription.startAtUtc)}, ${subscriptionPeriod(overview.activeSubscription.status, overview.activeSubscription.expiresAtUtc)}`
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
            <PortalDataCard title="Plano contratado">
              <div className="p-4 space-y-4">
                <p className="text-sm text-text-secondary">
                  Plano atual:{' '}
                  <span className="font-medium text-text-primary">{overview.currentPlanName || 'Sem plano'}</span>
                </p>
                {optional.data?.modules?.length ? (
                  <dl className="space-y-3 text-sm">
                    <Row
                      label={turningOff ? `Mensalidade a partir de ${date(turningOff.offFromUtc)}` : 'Mensalidade'}
                      value={optional.data.isCourtesy ? 'Sem cobrança durante a cortesia' : `${money(optional.data.monthlyAmount)}/mês`}
                    />
                    {optional.data.modules.map((x) => (
                      <Row
                        key={x.key}
                        label={`${x.name} · ${x.startsOff ? '+ ' : ''}${money(x.amount)}/mês`}
                        value={optionalModuleState(x.state, x.offFromUtc, x.startsOff)}
                      />
                    ))}
                  </dl>
                ) : null}
                {site.data?.offered ? (
                  <dl className="space-y-3 text-sm">
                    <Row label="Vitrine" value={sitePlanState(site.data)} />
                  </dl>
                ) : null}
                <p className="text-xs text-text-muted">
                  Trocar o plano cria a assinatura na versão publicada e libera os módulos dele. Só planos à venda
                  aparecem na lista.
                </p>
                <PortalActionButton
                  variant="primary"
                  disabled={isSuspended}
                  onClick={() => {
                    chooseOffer('')
                    setOfferOpen(true)
                  }}
                >
                  Trocar plano
                </PortalActionButton>
                {isSuspended ? (
                  <p className="text-xs text-warning">Reative o cliente antes de trocar o plano.</p>
                ) : null}
              </div>
            </PortalDataCard>
          ) : null}

          {tab === 'courtesy' ? (
            <div className="space-y-6">
              <PortalDataCard title="Cortesia">
                <div className="p-4 space-y-4">
                  <p className="text-xs text-text-muted">
                    Libera um plano publicado sem cobrança até a data de fim. Na data, os módulos são desligados
                    sozinhos. Trocar o plano do cliente durante a cortesia encerra a cortesia e mantém o plano novo.
                  </p>
                  {courtesy.isLoading ? (
                    <PortalLoadingState label="Carregando cortesia…" />
                  ) : courtesy.isError ? (
                    <PortalErrorState message={errorMessage(courtesy.error)} onRetry={() => void courtesy.refetch()} />
                  ) : courtesy.data?.open ? (
                    <>
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        <Row label="Plano" value={offerName(courtesy.data.open.offerId)} />
                        <Row
                          label="Período"
                          value={`${date(courtesy.data.open.startsAtUtc)} até ${date(courtesy.data.open.endsAtUtc)}`}
                        />
                        <Row label="Motivo" value={courtesy.data.open.reason || '—'} />
                        <Row label="Concedida por" value={who(courtesy.data.open.grantedBy)} />
                      </dl>
                      <PortalActionButton
                        onClick={() => {
                          setRevokeReason('')
                          setRevokeOpen(true)
                        }}
                      >
                        Encerrar cortesia
                      </PortalActionButton>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-text-secondary">Este cliente não tem cortesia em andamento.</p>
                      <PortalActionButton
                        variant="primary"
                        disabled={isSuspended || hasPaidPlan}
                        onClick={() => {
                          setCourtesyOfferId('')
                          setCourtesyEnd(dateInDays(30))
                          setCourtesyReason('')
                          setCourtesyOpen(true)
                        }}
                      >
                        Conceder cortesia
                      </PortalActionButton>
                      {isSuspended ? (
                        <p className="text-xs text-warning">Reative o cliente antes de conceder uma cortesia.</p>
                      ) : hasPaidPlan ? (
                        <p className="text-xs text-warning">
                          Este cliente já tem um plano ativo. A cortesia é para quem está sem plano ou em trial.
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              </PortalDataCard>
              <PortalDataCard title="Cortesias anteriores">
                <PortalDataGrid
                  loading={courtesy.isLoading}
                  rows={(courtesy.data?.history ?? []).filter((g) => g.state !== 'open')}
                  rowKey={(g) => g.id}
                  emptyTitle="Nenhuma cortesia encerrada"
                  emptyMessage="Cortesias que venceram ou foram encerradas aparecem aqui."
                  columns={[
                    { id: 'offer', header: 'Plano', render: (g) => offerName(g.offerId) },
                    { id: 'period', header: 'Período', render: (g) => `${date(g.startsAtUtc)} até ${date(g.endsAtUtc)}` },
                    {
                      id: 'state',
                      header: 'Situação',
                      render: (g) => {
                        const s = courtesyState(g.state)
                        return <PortalStatusBadge label={s.label} tone={s.tone} />
                      },
                    },
                    { id: 'ended', header: 'Encerrada em', render: (g) => date(g.endedAtUtc) },
                    { id: 'reason', header: 'Motivo', render: (g) => g.reason },
                  ]}
                />
              </PortalDataCard>
            </div>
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
              <TenantRefundsPanel tenantId={tenantId} />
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
                  emptyMessage="Suspensões, reativações e trocas de plano aparecem aqui, com quem fez e o motivo."
                  columns={[
                    { id: 'when', header: 'Quando', render: (a) => dateTime(a.occurredAtUtc) },
                    { id: 'what', header: 'O quê', render: (a) => actionLabel(a.action) },
                    { id: 'reason', header: 'Motivo', render: (a) => a.reason || '—' },
                    { id: 'who', header: 'Quem', render: (a) => <span className="text-xs">{who(a.actor)}</span> },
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
        title="Trocar plano"
        onClose={() => setOfferOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setOfferOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void confirmOffer()}
              disabled={actions.activateOffer.isPending}
            >
              {actions.activateOffer.isPending ? 'Aguarde…' : 'Ativar plano'}
            </PortalActionButton>
          </>
        }
      >
        {sellable.length === 0 && !offers.isLoading ? (
          <p className="text-sm text-text-secondary">
            Nenhum plano à venda. Publique um plano em{' '}
            <Link to="/app/plans" className="text-data underline">
              Planos
            </Link>
            .
          </p>
        ) : (
          <PortalField label="Plano">
            <PortalSelect
              value={offerId}
              onChange={(e) => chooseOffer(e.target.value)}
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
        {numbersOver ? (
          <WhatsAppNumbersChoice
            over={numbersOver}
            answers={numberAnswers}
            planPrice={sellable.find((o) => o.id === offerId)?.publishedVersion?.priceAmount}
            onChange={setNumberAnswers}
          />
        ) : null}
      </PortalModalShell>

      <PortalModalShell
        open={courtesyOpen}
        title="Conceder cortesia"
        description="O cliente recebe os módulos e as cotas do plano, sem cobrança, até a data de fim."
        onClose={() => setCourtesyOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setCourtesyOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void confirmCourtesy()}
              disabled={actions.grantCourtesy.isPending}
            >
              {actions.grantCourtesy.isPending ? 'Aguarde…' : 'Conceder'}
            </PortalActionButton>
          </>
        }
      >
        <div className="space-y-4">
          <PortalField label="Plano">
            <PortalSelect
              value={courtesyOfferId}
              onChange={(e) => setCourtesyOfferId(e.target.value)}
              options={[
                { value: '', label: offers.isLoading ? 'Carregando…' : 'Selecione…' },
                ...sellable.map((o) => ({ value: o.id, label: o.name ?? o.code ?? o.id })),
              ]}
            />
          </PortalField>
          <PortalField label="Termina em" hint={`Até ${MAX_COURTESY_DAYS} dias. Vale até o fim do dia escolhido.`}>
            <PortalInput
              type="date"
              value={courtesyEnd}
              min={dateInDays(1)}
              max={dateInDays(MAX_COURTESY_DAYS)}
              onChange={(e) => setCourtesyEnd(e.target.value)}
            />
          </PortalField>
          <PortalField label="Motivo" hint="Fica no histórico do cliente. De 5 a 500 caracteres.">
            <PortalTextarea value={courtesyReason} onChange={(e) => setCourtesyReason(e.target.value)} maxLength={500} />
          </PortalField>
        </div>
      </PortalModalShell>

      <PortalModalShell
        open={revokeOpen}
        title="Encerrar cortesia"
        description="Os módulos do plano são desligados agora."
        onClose={() => setRevokeOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setRevokeOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton
              variant="primary"
              onClick={() => void confirmRevoke()}
              disabled={actions.revokeCourtesy.isPending}
            >
              {actions.revokeCourtesy.isPending ? 'Aguarde…' : 'Encerrar'}
            </PortalActionButton>
          </>
        }
      >
        <PortalField label="Motivo" hint="Fica no histórico do cliente. De 5 a 500 caracteres.">
          <PortalTextarea value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} maxLength={500} />
        </PortalField>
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
