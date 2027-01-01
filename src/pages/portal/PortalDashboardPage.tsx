import { Link } from 'react-router-dom'
import { PortalErrorState, PortalModuleCard, PortalPageHeader } from '../../components/portal/ui'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PORTAL_MODULES } from '../../config/portalNavigation'
import type { BackofficeOverview } from '../../portal/api/schema'
import { useBackofficeHealth, useBackofficeOverview, useMessagePrices, usePaymentFormRequests } from '../../portal/query/hooks'
import { errorMessage } from '../../lib/api/apiError'
import { calendarDay, dateTime, healthStatus, messagePrice, money } from '../../portal/format'

type JourneyRow = {
  id: string
  label: string
  value: string
  hint: string
  ok: boolean
  actionLabel: string
  actionTo: string
}

const describeBusySite = ({ name, visits, previousVisits }: BackofficeOverview['busySites'][number]) =>
  `${name ?? 'Cliente sem nome'}: ${previousVisits.toLocaleString('pt-BR')} e depois ${visits.toLocaleString('pt-BR')} visitas`

export default function PortalDashboardPage() {
  const overview = useBackofficeOverview()
  const health = useBackofficeHealth()
  const messagePrices = useMessagePrices().data
  const paymentRequests = usePaymentFormRequests().data
  const o = overview.data
  // Um inftec-core anterior à contagem de visitas não manda a lista.
  const busySites = o?.busySites ?? []
  const healthLabel = health.isLoading ? 'Verificando…' : healthStatus(health.data?.status).label
  const healthOk = health.data?.status === 'ok'

  const journeyRows: JourneyRow[] = o
    ? [
        {
          id: 'suspended',
          label: 'Clientes suspensos',
          value: String(o.customers.suspended),
          hint: 'Membros do cliente recebem bloqueio em toda chamada',
          ok: o.customers.suspended === 0,
          actionLabel: 'Ver suspensos',
          actionTo: '/app/tenants?status=suspended',
        },
        {
          id: 'overdue',
          label: 'Faturas vencidas',
          value: `${o.billing.overdueCount} · ${money(o.billing.overdueAmount)}`,
          hint: 'Em aberto com vencimento passado',
          ok: o.billing.overdueCount === 0,
          actionLabel: 'Ver vencidas',
          actionTo: '/app/billing?situation=overdue',
        },
        ...(paymentRequests
          ? [
              {
                id: 'payment-form-requests',
                label: 'Pedidos para trocar a forma de pagamento',
                value: String(paymentRequests.length),
                hint: 'O cliente troca uma vez por mês. Outra troca no mesmo mês espera a resposta da equipe',
                ok: paymentRequests.length === 0,
                actionLabel: 'Ver pedidos',
                actionTo: '/app/billing',
              },
            ]
          : []),
        {
          id: 'draft',
          label: 'Planos nunca publicados',
          value: String(o.catalog.neverPublished),
          hint: 'Rascunhos não aparecem na página de preços nem podem ser vendidos',
          ok: o.catalog.neverPublished === 0,
          actionLabel: 'Ver planos',
          actionTo: '/app/plans',
        },
        {
          id: 'new-version',
          label: 'Planos com versão nova pendente',
          value: String(o.catalog.pendingNewVersion),
          hint: 'Quem já assina continua na versão publicada até a nova sair',
          ok: o.catalog.pendingNewVersion === 0,
          actionLabel: 'Ver planos',
          actionTo: '/app/plans',
        },
        {
          id: 'busy-sites',
          label: 'Vitrines com visitas demais',
          value: String(busySites.length),
          hint: busySites.length
            ? `Falar com o cliente. ${busySites.map(describeBusySite).join('; ')}`
            : 'Mais de 20 mil visitas por mês em dois meses seguidos',
          ok: busySites.length === 0,
          actionLabel: busySites.length === 1 ? 'Ver cliente' : 'Ver clientes',
          actionTo: busySites.length === 1 ? `/app/tenants/${busySites[0].tenantId}` : '/app/tenants',
        },
        {
          id: 'team',
          label: 'Equipe com acesso',
          value: String(o.teamMembers),
          hint: 'Mínimo recomendado: 2 administradores',
          ok: o.teamMembers >= 2,
          actionLabel: 'Ver equipe',
          actionTo: '/app/team',
        },
        ...(messagePrices
          ? [
              {
                id: 'message-price',
                label: 'Preço da Meta no WhatsApp',
                value: messagePrice(messagePrices.current.amount),
                hint: messagePrices.needsCheck
                  ? 'Ninguém conferiu a tabela da Meta neste mês. Os clientes veem este preço'
                  : `Conferido em ${calendarDay(messagePrices.current.checkedOn)}. Os clientes veem este preço`,
                ok: !messagePrices.needsCheck,
                actionLabel: 'Conferir preço',
                actionTo: '/app/whatsapp-price',
              },
            ]
          : []),
      ]
    : []

  return (
    <div className="space-y-8">
      <PortalPageHeader
        title="Visão operacional"
        description="Números do negócio vindos do core: clientes, cobrança, catálogo e equipe."
        kicker=""
        actions={
          <PortalActionButton onClick={() => void overview.refetch()} disabled={overview.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      {overview.isError ? (
        <PortalErrorState message={errorMessage(overview.error)} onRetry={() => void overview.refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Clientes ativos"
              value={o ? `${o.customers.active} de ${o.customers.total}` : '—'}
              to="/app/tenants?status=active"
              loading={overview.isLoading}
            />
            <StatCard
              label="Em trial"
              value={o?.customers.trial ?? '—'}
              to="/app/tenants?status=trial"
              loading={overview.isLoading}
            />
            <StatCard
              label="Em aberto"
              value={o ? money(o.billing.pendingAmount + o.billing.overdueAmount) : '—'}
              to="/app/billing?situation=pending"
              loading={overview.isLoading}
              tone={o && o.billing.overdueCount > 0 ? 'warning' : undefined}
            />
            <StatCard
              label="Plataforma"
              value={healthLabel}
              to="/app/diagnostics"
              loading={health.isLoading}
              tone={healthOk ? 'success' : 'warning'}
            />
          </div>

          <PortalDataGrid
            rows={journeyRows}
            rowKey={(r) => r.id}
            loading={overview.isLoading}
            columns={[
              { id: 'label', header: 'Indicador', render: (r) => r.label },
              { id: 'value', header: 'Valor', render: (r) => <span className="font-semibold">{r.value}</span> },
              {
                id: 'st',
                header: 'Estado',
                render: (r) => <PortalStatusBadge label={r.ok ? 'OK' : 'Atenção'} tone={r.ok ? 'success' : 'warning'} />,
              },
              { id: 'hint', header: 'Notas', render: (r) => <span className="text-xs text-text-muted">{r.hint}</span> },
            ]}
            actions={(r) => (
              <Link to={r.actionTo} className="text-sm font-medium text-data hover:underline whitespace-nowrap">
                {r.actionLabel}
              </Link>
            )}
          />
          {o ? <p className="text-xs text-text-muted">Atualizado em {dateTime(o.generatedAtUtc)}.</p> : null}
        </>
      )}

      <div>
        <h2 className="text-sm font-semibold text-text-primary mb-4">Atalhos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PORTAL_MODULES.map((mod) => (
            <PortalModuleCard key={mod.to} {...mod} />
          ))}
        </div>
      </div>

      {!health.isLoading && health.data && !healthOk ? (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-warning">
          Alguma dependência da plataforma não está OK.{' '}
          <Link to="/app/diagnostics" className="underline">
            Abrir diagnóstico
          </Link>
        </div>
      ) : null}
    </div>
  )
}

function StatCard({
  label,
  value,
  to,
  loading,
  tone,
}: {
  label: string
  value: string | number
  to: string
  loading?: boolean
  tone?: 'success' | 'warning'
}) {
  return (
    <Link
      to={to}
      className="rounded-xl border border-border bg-bg-secondary/60 p-5 hover:border-data/30 transition-colors block"
    >
      <p className="text-xs uppercase tracking-wide text-text-muted">{label}</p>
      <p
        className={`mt-2 text-2xl font-semibold ${tone === 'warning' ? 'text-warning' : tone === 'success' ? 'text-success' : 'text-text-primary'}`}
      >
        {loading ? '…' : value}
      </p>
    </Link>
  )
}
