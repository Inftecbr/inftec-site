import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import { PortalModalShell } from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { Offer, OfferVersion } from '../../portal/api/schema'
import { money, offerStatus } from '../../portal/format'
import { useCatalogReference, useOfferMutations, useOffers } from '../../portal/query/hooks'

export function priceLabel(version: OfferVersion | null | undefined): string {
  if (!version) return '—'
  return version.priceOnRequest ? 'Sob consulta' : `${money(version.priceAmount)}/mês`
}

type NewOffer = { productCode: string; code: string; name: string; description: string; displayOrder: string }

const EMPTY: NewOffer = { productCode: '', code: '', name: '', description: '', displayOrder: '0' }

export default function PortalOffersPage() {
  const toast = usePortalToast()
  const navigate = useNavigate()
  const offers = useOffers()
  const { products } = useCatalogReference()
  const { create } = useOfferMutations()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<NewOffer>(EMPTY)

  const text = search.trim().toLowerCase()
  const rows = (offers.data ?? [])
    .filter((o) => !text || `${o.name} ${o.code}`.toLowerCase().includes(text))
    .sort((a, b) => (a.productCode ?? '').localeCompare(b.productCode ?? '') || a.displayOrder - b.displayOrder)

  const productName = (code?: string | null) => products.data?.find((p) => p.code === code)?.name ?? code ?? '—'

  async function submit() {
    const productCode = form.productCode || products.data?.[0]?.code || ''
    try {
      const created = await create.mutateAsync({
        productCode,
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim() || null,
        displayOrder: Number(form.displayOrder) || 0,
        highlighted: false,
        showcaseVisible: false,
        terms: { priceAmount: 0, trialDays: 0, modules: [], optionalModules: [], quotas: [] },
      })
      toast.success('Oferta criada como rascunho. Agora defina preço, módulos e cotas.')
      setOpen(false)
      navigate(`/app/offers/${encodeURIComponent(created.id)}`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Ofertas"
        description="Catálogo comercial: o que está publicado aqui é o que o cliente vê na vitrine, paga e recebe liberado. Mudar uma oferta à venda cria uma versão nova; quem já assina continua na anterior."
        actions={
          <PortalActionButton onClick={() => void offers.refetch()} disabled={offers.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      <PortalPageToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar oferta"
        primaryAction={
          <PortalActionButton
            variant="primary"
            onClick={() => {
              setForm({ ...EMPTY, productCode: products.data?.[0]?.code ?? '' })
              setOpen(true)
            }}
          >
            Nova oferta
          </PortalActionButton>
        }
      />

      {offers.isError ? (
        <PortalErrorState message={errorMessage(offers.error)} onRetry={() => void offers.refetch()} />
      ) : (
        <PortalDataCard title="Ofertas">
          <PortalDataGrid
            loading={offers.isLoading}
            rows={rows}
            rowKey={(o) => o.id}
            emptyTitle="Nenhuma oferta"
            emptyMessage="Crie a primeira oferta. Ela nasce como rascunho e só vai para a vitrine depois de publicada."
            columns={[
              {
                id: 'name',
                header: 'Oferta',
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
              { id: 'showcase', header: 'Vitrine', render: (o) => (o.showcaseVisible && o.sellable ? 'Sim' : 'Não') },
            ]}
            actions={(o) => (
              <Link
                to={`/app/offers/${encodeURIComponent(o.id)}`}
                className="inline-flex items-center rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary hover:bg-bg-secondary"
              >
                Abrir
              </Link>
            )}
          />
        </PortalDataCard>
      )}

      <PortalModalShell
        open={open}
        title="Nova oferta"
        description="A oferta nasce como rascunho. Preço, módulos e cotas você define na tela da oferta."
        onClose={() => setOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void submit()} disabled={create.isPending}>
              {create.isPending ? 'Aguarde…' : 'Criar rascunho'}
            </PortalActionButton>
          </>
        }
      >
        <div className="space-y-4">
          <PortalField label="Produto">
            <PortalSelect
              value={form.productCode}
              onChange={(e) => setForm({ ...form, productCode: e.target.value })}
              options={(products.data ?? []).map((p) => ({ value: p.code ?? '', label: p.name ?? p.code ?? '' }))}
            />
          </PortalField>
          <PortalField label="Código" hint="Estável, minúsculo, sem espaço. Ex.: profissional. Não muda depois.">
            <PortalInput value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </PortalField>
          <PortalField label="Nome">
            <PortalInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </PortalField>
          <PortalField label="Descrição">
            <PortalTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </PortalField>
          <PortalField label="Ordem na vitrine">
            <PortalInput
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
            />
          </PortalField>
        </div>
      </PortalModalShell>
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
