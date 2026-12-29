import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PortalEntityId } from '../../components/portal/ui/PortalTechnicalDetails'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalPagination from '../../components/portal/data/PortalPagination'
import { PortalSelect } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { errorMessage } from '../../lib/api/apiError'
import type { TenantStatusFilter } from '../../portal/api/schema'
import { subscriptionPeriod, subscriptionStatus, tenantStatus } from '../../portal/format'
import { useTenants } from '../../portal/query/hooks'

const PAGE_SIZE = 25
const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'active', label: 'Ativos' },
  { value: 'trial', label: 'Em trial' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'expired', label: 'Expirados' },
]

function parseStatus(value: string | null): TenantStatusFilter | undefined {
  return value === 'active' || value === 'trial' || value === 'suspended' || value === 'expired' ? value : undefined
}

export default function PortalTenantsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = parseStatus(searchParams.get('status'))
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim())

  const tenants = useTenants({ search: debouncedSearch || undefined, status, page, pageSize: PAGE_SIZE })

  function changeStatus(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('status', value)
    else next.delete('status')
    setSearchParams(next, { replace: true })
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Clientes"
        description="Todos os clientes do SaleFast. O cliente nasce pelo cadastro no SaleFast; aqui a equipe acompanha e age, sempre com motivo e registro."
        actions={
          <PortalActionButton onClick={() => void tenants.refetch()} disabled={tenants.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      <PortalPageToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        searchPlaceholder="Nome, e-mail, CPF/CNPJ ou id"
        secondaryActions={
          <div className="w-48">
            <PortalSelect
              value={status ?? ''}
              onChange={(e) => changeStatus(e.target.value)}
              options={STATUS_OPTIONS}
              aria-label="Filtrar por status"
            />
          </div>
        }
      />

      {tenants.isError ? (
        <PortalErrorState message={errorMessage(tenants.error)} onRetry={() => void tenants.refetch()} />
      ) : (
        <PortalDataCard title="Clientes">
          <PortalDataGrid
            loading={tenants.isLoading}
            rows={tenants.data?.items ?? []}
            rowKey={(t) => t.tenantId}
            emptyTitle="Nenhum cliente"
            emptyMessage={
              debouncedSearch || status
                ? 'Nenhum cliente casa com a busca ou o filtro.'
                : 'Ainda não há clientes. Eles aparecem aqui depois do cadastro no SaleFast.'
            }
            columns={[
              {
                id: 'name',
                header: 'Nome',
                render: (t) => (
                  <span>
                    <span className="text-text-primary font-medium">{t.name || 'Sem nome'}</span>
                    <PortalEntityId id={t.tenantId} />
                  </span>
                ),
              },
              {
                id: 'status',
                header: 'Status',
                render: (t) => {
                  const s = tenantStatus(t.status)
                  return <PortalStatusBadge label={s.label} tone={s.tone} />
                },
              },
              { id: 'plan', header: 'Plano', render: (t) => t.currentPlanName || '—' },
              {
                id: 'subscription',
                header: 'Assinatura',
                render: (t) => {
                  if (!t.activeSubscription) return '—'
                  const s = subscriptionStatus(t.activeSubscription.status)
                  return (
                    <span className="flex flex-col gap-1">
                      <PortalStatusBadge label={s.label} tone={s.tone} />
                      <span className="text-xs text-text-muted">
                        {subscriptionPeriod(t.activeSubscription.status, t.activeSubscription.expiresAtUtc)}
                      </span>
                    </span>
                  )
                },
              },
              {
                id: 'billing',
                header: 'Faturas em aberto',
                render: (t) => (t.billing.pendingInvoiceCount > 0 ? String(t.billing.pendingInvoiceCount) : '—'),
              },
            ]}
            actions={(t) => (
              <Link
                to={`/app/tenants/${encodeURIComponent(t.tenantId)}`}
                className="inline-flex items-center rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary hover:bg-bg-secondary"
              >
                Abrir
              </Link>
            )}
          />
          <PortalPagination
            page={page}
            pageSize={PAGE_SIZE}
            total={tenants.data?.total ?? 0}
            onPageChange={setPage}
            disabled={tenants.isFetching}
          />
        </PortalDataCard>
      )}
    </div>
  )
}
