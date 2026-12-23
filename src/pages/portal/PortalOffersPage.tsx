import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { Offer, OfferVersion } from '../../portal/api/schema'
import { money, offerStatus } from '../../portal/format'
import { useCatalogReference, useOffers } from '../../portal/query/hooks'

export function priceLabel(version: OfferVersion | null | undefined): string {
  if (!version) return '—'
  return version.priceOnRequest ? 'Sob consulta' : `${money(version.priceAmount)}/mês`
}

export default function PortalOffersPage() {
  const navigate = useNavigate()
  const offers = useOffers()
  const { products } = useCatalogReference()
  const [search, setSearch] = useState('')

  const text = search.trim().toLowerCase()
  const rows = (offers.data ?? [])
    .filter((o) => !text || `${o.name} ${o.code}`.toLowerCase().includes(text))
    .sort((a, b) => (a.productCode ?? '').localeCompare(b.productCode ?? '') || a.displayOrder - b.displayOrder)

  const productName = (code?: string | null) => products.data?.find((p) => p.code === code)?.name ?? code ?? '—'

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Planos"
        description="Os planos do SaleFast: o que está publicado aqui é o que o cliente vê na página de preços, paga e recebe liberado. Mudar um plano à venda cria uma versão nova; quem já assina continua na anterior."
        actions={
          <PortalActionButton onClick={() => void offers.refetch()} disabled={offers.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      <PortalPageToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar plano"
        primaryAction={
          <PortalActionButton
            variant="primary"
            onClick={() => navigate('/app/plans/new')}
          >
            Novo plano
          </PortalActionButton>
        }
      />

      {offers.isError ? (
        <PortalErrorState message={errorMessage(offers.error)} onRetry={() => void offers.refetch()} />
      ) : (
        <PortalDataCard title="Planos">
          <PortalDataGrid
            loading={offers.isLoading}
            rows={rows}
            rowKey={(o) => o.id}
            emptyTitle="Nenhum plano"
            emptyMessage="Crie o primeiro plano em Novo plano. Ele nasce como rascunho e só vai para a página de preços depois de publicado."
            columns={[
              {
                id: 'name',
                header: 'Plano',
                render: (o) => (
                  <span>
                    <span className="text-text-primary font-medium">{o.name}</span>
                    {o.highlighted ? <span className="ml-2 text-xs text-data">recomendada</span> : null}
                    <span className="block font-mono text-[10px] text-text-muted">{o.code}</span>
                  </span>
                ),
              },
              { id: 'product', header: 'Produto', render: (o) => productName(o.productCode) },
              { id: 'status', header: 'Situação', render: (o) => <StatusCell offer={o} /> },
              { id: 'price', header: 'Preço à venda', render: (o) => priceLabel(o.publishedVersion) },
              { id: 'showcase', header: 'Na página de preços', render: (o) => (o.showcaseVisible && o.sellable ? 'Sim' : 'Não') },
            ]}
            actions={(o) => (
              <Link
                to={`/app/plans/${encodeURIComponent(o.id)}`}
                className="inline-flex items-center rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary hover:bg-bg-secondary"
              >
                Abrir
              </Link>
            )}
          />
        </PortalDataCard>
      )}

    </div>
  )
}

function StatusCell({ offer }: { offer: Offer }) {
  const s = offerStatus(offer.status)
  return (
    <span className="flex flex-col gap-1 items-start">
      <PortalStatusBadge label={s.label} tone={s.tone} />
      {offer.status === 'published' && offer.draftVersion ? (
        <span className="text-xs text-text-muted">versão {offer.draftVersion.number} em rascunho</span>
      ) : null}
    </span>
  )
}
