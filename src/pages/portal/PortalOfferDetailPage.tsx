import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalConfirmDialog from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import OfferProfitabilityPanel from '../../components/portal/offers/OfferProfitabilityPanel'
import ProfitGoalFields from '../../components/portal/offers/ProfitGoalFields'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { Offer, OfferVersion, QuotaType, ShowcaseItem } from '../../portal/api/schema'
import { dateTime, money, offerStatus, optionalAmountError, parseAmount, priceRuleError } from '../../portal/format'
import { goalDraftFrom, goalFrom, profitabilityInput, type GoalDraft } from '../../portal/profitability'
import { useCatalogReference, useOffer, useOfferMutations, useProfitGoal, useSaveProfitGoal } from '../../portal/query/hooks'
import { priceLabel } from './PortalOffersPage'

type QuotaDraft = { limit: string; unlimited: boolean }
type TermsDraft = {
  price: string
  onRequest: boolean
  trialDays: string
  modules: string[]
  /** Valor por mês dos módulos que o cliente pode desligar. */
  optional: Record<string, string>
  quotas: Record<string, QuotaDraft>
}

function termsFrom(version: OfferVersion | null | undefined): TermsDraft {
  return {
    price: version?.priceAmount != null ? String(version.priceAmount) : '',
    onRequest: Boolean(version?.priceOnRequest),
    trialDays: String(version?.trialDays ?? 0),
    modules: [...(version?.modules ?? [])],
    optional: Object.fromEntries((version?.optionalModules ?? []).map((x) => [x.moduleKey ?? '', String(x.amount)])),
    quotas: Object.fromEntries(
      (version?.quotas ?? []).map((q) => [
        q.quotaKey ?? '',
        { limit: q.limit != null ? String(q.limit) : '', unlimited: q.unlimited },
      ])
    ),
  }
}

type Confirm = 'publish' | 'new-version' | 'discard' | 'retire'

const CONFIRM_TEXT: Record<Confirm, { title: string; description: string; label: string; destructive?: boolean }> = {
  publish: {
    title: 'Publicar versão',
    description:
      'A versão em rascunho passa a valer para novas assinaturas e, se marcada, aparece na vitrine. Quem já assina continua na versão que contratou.',
    label: 'Publicar',
  },
  'new-version': {
    title: 'Criar versão nova',
    description: 'Abre um rascunho a partir da versão publicada. Nada muda para os clientes até você publicar.',
    label: 'Criar rascunho',
  },
  discard: {
    title: 'Descartar rascunho',
    description: 'As mudanças não publicadas desta oferta são apagadas. A versão publicada continua valendo.',
    label: 'Descartar',
    destructive: true,
  },
  retire: {
    title: 'Aposentar oferta',
    description:
      'A oferta sai da vitrine e de novas assinaturas. Nada é apagado e quem já assina continua até trocar de oferta. Não dá para desfazer.',
    label: 'Aposentar',
    destructive: true,
  },
}

const AVAILABILITY = [
  { value: 'included', label: 'Incluído' },
  { value: 'excluded', label: 'Não incluído' },
  { value: 'under_evaluation', label: 'Sob avaliação' },
]

export default function PortalOfferDetailPage() {
  const { offerId = '' } = useParams()
  const toast = usePortalToast()
  const offer = useOffer(offerId)
  const { modules, quotaTypes } = useCatalogReference()
  const m = useOfferMutations()
  const savedGoal = useProfitGoal(offerId)
  const saveGoal = useSaveProfitGoal()
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const [presentation, setPresentation] = useState({ name: '', description: '', displayOrder: '0', highlighted: false, showcaseVisible: false })
  const [terms, setTerms] = useState<TermsDraft>(termsFrom(null))
  const [goal, setGoal] = useState<GoalDraft>(goalDraftFrom(null))
  const [items, setItems] = useState<ShowcaseItem[]>([])

  const o = offer.data
  useEffect(() => {
    if (!o) return
    setPresentation({
      name: o.name ?? '',
      description: o.description ?? '',
      displayOrder: String(o.displayOrder),
      highlighted: o.highlighted,
      showcaseVisible: o.showcaseVisible,
    })
    setTerms(termsFrom(o.draftVersion))
    setItems((o.showcaseItems ?? []).map((i) => ({ label: i.label, availability: i.availability, order: i.order })))
  }, [o])

  useEffect(() => {
    if (savedGoal.data) setGoal(goalDraftFrom(savedGoal.data))
  }, [savedGoal.data])

  if (offer.isLoading) return <PortalLoadingState label="Carregando oferta…" />
  if (offer.isError || !o) {
    return (
      <PortalErrorState
        message={offer.isError ? errorMessage(offer.error) : 'Oferta não encontrada.'}
        onRetry={() => void offer.refetch()}
      />
    )
  }

  const moduleName = (key: string) => modules.data?.find((x) => x.key === key)?.name ?? key
  const retired = o.status === 'retired'
  const draft = o.draftVersion
  const status = offerStatus(o.status)
  const busy =
    m.publish.isPending || m.newVersion.isPending || m.discardDraft.isPending || m.retire.isPending

  async function run<T>(action: () => Promise<T>, ok: string) {
    try {
      await action()
      toast.success(ok)
      return true
    } catch (e) {
      toast.error(errorMessage(e))
      return false
    }
  }

  async function savePresentation() {
    await run(
      () =>
        m.updatePresentation.mutateAsync({
          offerId,
          body: {
            name: presentation.name.trim(),
            description: presentation.description.trim() || null,
            displayOrder: Number(presentation.displayOrder) || 0,
            highlighted: presentation.highlighted,
            showcaseVisible: presentation.showcaseVisible,
          },
        }),
      'Apresentação salva.'
    )
  }

  function visibleQuotaTypes(): QuotaType[] {
    return (quotaTypes.data ?? []).filter((q) => !q.requiredModuleKey || terms.modules.includes(q.requiredModuleKey))
  }

  async function saveTerms() {
    const price = parseAmount(terms.price)
    if (!terms.onRequest && price === null) {
      toast.error('Informe o preço em reais (zero ou mais) ou marque "sob consulta".')
      return
    }
    const optionalModules = terms.onRequest
      ? []
      : terms.modules
          .filter((key) => key in terms.optional)
          .map((key) => ({ moduleKey: key, amount: parseAmount(terms.optional[key]) ?? 0 }))
    if (optionalModules.some((x) => !(x.amount > 0))) {
      toast.error('Informe o valor por mês de cada módulo que o cliente pode desligar.')
      return
    }
    const profitGoal = goalFrom(goal)
    if (savedGoal.data && !profitGoal) {
      toast.error('Preencha a meta de lucro com números. Clientes e minutos são números inteiros.')
      return
    }
    const quotas = visibleQuotaTypes()
      .map((q) => ({ key: q.key ?? '', draft: terms.quotas[q.key ?? ''] }))
      .filter((q) => q.draft && (q.draft.unlimited || q.draft.limit.trim() !== ''))
      .map((q) => ({
        quotaKey: q.key,
        limit: q.draft.unlimited ? null : parseAmount(q.draft.limit),
        unlimited: q.draft.unlimited,
      }))
    if (quotas.some((q) => !q.unlimited && !Number.isInteger(q.limit))) {
      toast.error('Informe cada cota como número inteiro, a partir de zero, ou marque "Ilimitada".')
      return
    }
    await run(async () => {
      if (savedGoal.data && profitGoal) await saveGoal.mutateAsync({ offerId, goal: profitGoal })
      await m.updateDraftTerms.mutateAsync({
        offerId,
        body: {
          priceAmount: terms.onRequest ? null : price,
          trialDays: Number(terms.trialDays) || 0,
          modules: terms.modules,
          optionalModules,
          quotas,
        },
      })
    }, 'Condições do rascunho salvas.')
  }

  async function saveItems() {
    const cleaned = items
      .map((i, index) => ({ ...i, label: (i.label ?? '').trim(), order: index }))
      .filter((i) => i.label !== '')
    await run(() => m.replaceShowcaseItems.mutateAsync({ offerId, items: cleaned }), 'Itens da vitrine salvos.')
  }

  async function confirmAction() {
    if (!confirm) return
    const actions: Record<Confirm, () => Promise<Offer>> = {
      publish: () => m.publish.mutateAsync(offerId),
      'new-version': () => m.newVersion.mutateAsync(offerId),
      discard: () => m.discardDraft.mutateAsync(offerId),
      retire: () => m.retire.mutateAsync(offerId),
    }
    const messages: Record<Confirm, string> = {
      publish: 'Versão publicada.',
      'new-version': 'Rascunho da versão nova criado.',
      discard: 'Rascunho descartado.',
      retire: 'Oferta aposentada.',
    }
    await run(actions[confirm], messages[confirm])
    setConfirm(null)
  }

  function toggleModule(key: string) {
    setTerms((t) => ({
      ...t,
      modules: t.modules.includes(key) ? t.modules.filter((k) => k !== key) : [...t.modules, key],
    }))
  }

  function setOptional(key: string, amount: string | null) {
    setTerms((t) => {
      const { [key]: _removed, ...others } = t.optional
      return { ...t, optional: amount === null ? others : { ...others, [key]: amount } }
    })
  }

  function setQuota(key: string, patch: Partial<QuotaDraft>) {
    setTerms((t) => ({
      ...t,
      quotas: { ...t.quotas, [key]: { ...(t.quotas[key] ?? { limit: '', unlimited: false }), ...patch } },
    }))
  }

  return (
    <div className="space-y-6">
      <Link to="/app/offers" className="text-sm text-data hover:underline inline-block mb-2">
        ← Voltar para Ofertas
      </Link>

      <PortalPageHeader
        title={o.name ?? 'Oferta'}
        description={`${o.code} · ${o.publishedVersion ? priceLabel(o.publishedVersion) : 'ainda não publicada'}`}
        kicker="Oferta"
        actions={
          retired ? undefined : (
            <>
              {draft ? (
                <PortalActionButton variant="primary" onClick={() => setConfirm('publish')} disabled={busy}>
                  Publicar versão {draft.number}
                </PortalActionButton>
              ) : (
                <PortalActionButton onClick={() => setConfirm('new-version')} disabled={busy}>
                  Criar versão nova
                </PortalActionButton>
              )}
              {draft && o.publishedVersion ? (
                <PortalActionButton onClick={() => setConfirm('discard')} disabled={busy}>
                  Descartar rascunho
                </PortalActionButton>
              ) : null}
              <PortalActionButton variant="ghost" onClick={() => setConfirm('retire')} disabled={busy}>
                Aposentar
              </PortalActionButton>
            </>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <PortalStatusBadge label={status.label} tone={status.tone} />
        {o.sellable && o.showcaseVisible ? <PortalStatusBadge label="Na vitrine" tone="data" /> : null}
        {retired ? (
          <span className="text-xs text-text-muted">
            Aposentada em {dateTime(o.retiredAtUtc)} por {o.retiredBy ?? '—'}
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PortalDataCard title="Apresentação">
          <div className="p-4 space-y-4">
            <p className="text-xs text-text-muted">Vale na hora, para todas as versões. Não muda preço nem o que foi contratado.</p>
            <PortalField label="Nome">
              <PortalInput
                value={presentation.name}
                disabled={retired}
                onChange={(e) => setPresentation({ ...presentation, name: e.target.value })}
              />
            </PortalField>
            <PortalField label="Descrição">
              <PortalTextarea
                value={presentation.description}
                disabled={retired}
                onChange={(e) => setPresentation({ ...presentation, description: e.target.value })}
              />
            </PortalField>
            <PortalField label="Ordem na vitrine">
              <PortalInput
                type="number"
                min={0}
                value={presentation.displayOrder}
                disabled={retired}
                onChange={(e) => setPresentation({ ...presentation, displayOrder: e.target.value })}
              />
            </PortalField>
            <Check
              label="Aparece na vitrine do SaleFast"
              checked={presentation.showcaseVisible}
              disabled={retired}
              onChange={(v) => setPresentation({ ...presentation, showcaseVisible: v })}
            />
            <Check
              label="Destacar como recomendada"
              checked={presentation.highlighted}
              disabled={retired}
              onChange={(v) => setPresentation({ ...presentation, highlighted: v })}
            />
            {!retired ? (
              <PortalActionButton onClick={() => void savePresentation()} disabled={m.updatePresentation.isPending}>
                Salvar apresentação
              </PortalActionButton>
            ) : null}
          </div>
        </PortalDataCard>

        <PortalDataCard title="Versão publicada">
          {o.publishedVersion ? (
            <VersionSummary version={o.publishedVersion} moduleName={moduleName} />
          ) : (
            <p className="p-4 text-sm text-text-secondary">
              Ainda não publicada. Esta oferta não aparece na vitrine e não pode ser atribuída a clientes.
            </p>
          )}
        </PortalDataCard>
      </div>

      {draft && !retired ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
          <PortalDataCard title={`Condições do rascunho · versão ${draft.number}`}>
            <div className="p-4 space-y-6">
              {draft.missingQuotaKeys && draft.missingQuotaKeys.length > 0 ? (
                <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm text-warning">
                  Para publicar, defina as cotas:{' '}
                  {draft.missingQuotaKeys
                    .map((k) => quotaTypes.data?.find((q) => q.key === k)?.name ?? k)
                    .join(', ')}
                  .
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-3">
                <PortalField
                  label="Preço por mês (R$)"
                  hint="Regra comercial: preço inteiro terminado em 7 (ex.: 297)."
                  error={priceRuleError(terms.price, terms.onRequest)}
                >
                  <PortalInput
                    inputMode="decimal"
                    value={terms.price}
                    disabled={terms.onRequest}
                    onChange={(e) => setTerms({ ...terms, price: e.target.value })}
                  />
                </PortalField>
                <PortalField label="Dias de trial">
                  <PortalInput
                    type="number"
                    min={0}
                    value={terms.trialDays}
                    onChange={(e) => setTerms({ ...terms, trialDays: e.target.value })}
                  />
                </PortalField>
                <div className="pt-6">
                  <Check
                    label="Sob consulta (sem preço público)"
                    checked={terms.onRequest}
                    onChange={(v) => setTerms({ ...terms, onRequest: v })}
                  />
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-text-primary">Módulos liberados</p>
                <p className="text-xs text-text-muted mt-0.5">Pelo menos um para publicar.</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {(modules.data ?? []).map((mod) => (
                    <Check
                      key={mod.key}
                      label={mod.name ?? mod.key ?? ''}
                      hint={mod.key ?? undefined}
                      checked={terms.modules.includes(mod.key ?? '')}
                      onChange={() => toggleModule(mod.key ?? '')}
                    />
                  ))}
                </div>
              </div>

              {!terms.onRequest && terms.modules.length > 0 ? (
                <OptionalModulesFields
                  terms={terms}
                  moduleKeys={(modules.data ?? []).map((x) => x.key ?? '').filter((key) => terms.modules.includes(key))}
                  moduleName={moduleName}
                  onChange={setOptional}
                />
              ) : null}

              <div>
                <p className="text-sm font-medium text-text-primary">Cotas por mês</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Aparecem só as cotas dos módulos marcados. Ilimitada precisa ser marcada de propósito.
                </p>
                <div className="mt-3 space-y-3">
                  {visibleQuotaTypes().map((q) => {
                    const value = terms.quotas[q.key ?? ''] ?? { limit: '', unlimited: false }
                    return (
                      <div key={q.key} className="grid gap-3 sm:grid-cols-[1fr_160px_auto] sm:items-end">
                        <div className="text-sm">
                          <span className="text-text-primary">{q.name}</span>
                          <span className="block text-xs text-text-muted">{q.unit}</span>
                        </div>
                        <PortalInput
                          type="number"
                          min={0}
                          value={value.limit}
                          disabled={value.unlimited}
                          aria-label={`Limite de ${q.name}`}
                          onChange={(e) => setQuota(q.key ?? '', { limit: e.target.value })}
                        />
                        <Check
                          label="Ilimitada"
                          checked={value.unlimited}
                          onChange={(v) => setQuota(q.key ?? '', { unlimited: v })}
                        />
                      </div>
                    )
                  })}
                  {visibleQuotaTypes().length === 0 ? (
                    <p className="text-xs text-text-muted">Nenhuma cota para os módulos marcados.</p>
                  ) : null}
                </div>
              </div>

              {savedGoal.isError ? (
                <PortalErrorState message={errorMessage(savedGoal.error)} onRetry={() => void savedGoal.refetch()} />
              ) : (
                <ProfitGoalFields goal={goal} disabled={!savedGoal.data} onChange={setGoal} />
              )}

              <PortalActionButton
                variant="primary"
                onClick={() => void saveTerms()}
                disabled={m.updateDraftTerms.isPending || saveGoal.isPending}
              >
                Salvar condições
              </PortalActionButton>
            </div>
          </PortalDataCard>
          <OfferProfitabilityPanel
            input={profitabilityInput(
              {
                price: terms.price,
                onRequest: terms.onRequest,
                optionalAmounts: terms.modules.filter((key) => key in terms.optional).map((key) => terms.optional[key]),
                quotas: Object.fromEntries(visibleQuotaTypes().map((q) => [q.key ?? '', terms.quotas[q.key ?? '']])),
              },
              goal
            )}
          />
        </div>
      ) : null}

      <PortalDataCard title="Itens da vitrine">
        <div className="p-4 space-y-3">
          <p className="text-xs text-text-muted">A tabela de recursos que o cliente vê ao comparar as ofertas.</p>
          {items.map((item, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_180px_auto] sm:items-center">
              <PortalInput
                value={item.label ?? ''}
                disabled={retired}
                placeholder="Ex.: Gestão de equipes"
                onChange={(e) => setItems(items.map((it, i) => (i === index ? { ...it, label: e.target.value } : it)))}
              />
              <PortalSelect
                value={item.availability ?? 'included'}
                disabled={retired}
                options={AVAILABILITY}
                onChange={(e) =>
                  setItems(items.map((it, i) => (i === index ? { ...it, availability: e.target.value } : it)))
                }
              />
              {!retired ? (
                <PortalActionButton variant="ghost" onClick={() => setItems(items.filter((_, i) => i !== index))}>
                  Remover
                </PortalActionButton>
              ) : null}
            </div>
          ))}
          {!retired ? (
            <div className="flex flex-wrap gap-2">
              <PortalActionButton
                onClick={() => setItems([...items, { label: '', availability: 'included', order: items.length }])}
              >
                Adicionar item
              </PortalActionButton>
              <PortalActionButton onClick={() => void saveItems()} disabled={m.replaceShowcaseItems.isPending}>
                Salvar itens
              </PortalActionButton>
            </div>
          ) : null}
        </div>
      </PortalDataCard>

      <PortalDataCard title="Versões">
        <PortalDataGrid
          rows={o.versions ?? []}
          rowKey={(v) => v.id}
          emptyTitle="Nenhuma versão"
          emptyMessage="—"
          columns={[
            { id: 'n', header: 'Versão', render: (v) => String(v.number) },
            {
              id: 'st',
              header: 'Situação',
              render: (v) => (
                <PortalStatusBadge
                  label={v.status === 'published' ? 'Publicada' : v.status === 'draft' ? 'Rascunho' : 'Substituída'}
                  tone={v.status === 'published' ? 'success' : v.status === 'draft' ? 'data' : 'muted'}
                />
              ),
            },
            { id: 'price', header: 'Preço', render: (v) => priceLabel(v) },
            { id: 'created', header: 'Criada', render: (v) => `${dateTime(v.createdAtUtc)} · ${v.createdBy ?? '—'}` },
            {
              id: 'published',
              header: 'Publicada',
              render: (v) => (v.publishedAtUtc ? `${dateTime(v.publishedAtUtc)} · ${v.publishedBy ?? '—'}` : '—'),
            },
          ]}
        />
      </PortalDataCard>

      {confirm ? (
        <PortalConfirmDialog
          open
          title={CONFIRM_TEXT[confirm].title}
          description={CONFIRM_TEXT[confirm].description}
          confirmLabel={CONFIRM_TEXT[confirm].label}
          destructive={CONFIRM_TEXT[confirm].destructive}
          loading={busy}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void confirmAction()}
        />
      ) : null}
    </div>
  )
}

function OptionalModulesFields({
  terms,
  moduleKeys,
  moduleName,
  onChange,
}: {
  terms: TermsDraft
  moduleKeys: string[]
  moduleName: (key: string) => string
  onChange: (key: string, amount: string | null) => void
}) {
  const amounts = terms.modules.filter((key) => key in terms.optional).map((key) => parseAmount(terms.optional[key]) ?? 0)
  const price = parseAmount(terms.price) ?? 0
  const base = price - amounts.reduce((sum, amount) => sum + amount, 0)
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Módulos que o cliente pode desligar</p>
      <p className="text-xs text-text-muted mt-0.5">
        Vêm ligados. O valor já está dentro do preço da oferta e sai da mensalidade quando o cliente desliga.
      </p>
      <div className="mt-3 space-y-3">
        {moduleKeys.map((key) => {
          const amount = terms.optional[key]
          const optional = amount !== undefined
          return (
            <div key={key} className="grid gap-3 sm:grid-cols-[260px_220px] sm:items-start">
              <Check label={moduleName(key)} checked={optional} onChange={(v) => onChange(key, v ? '' : null)} />
              {optional ? (
                <PortalField label="Valor por mês (R$)" error={optionalAmountError(amount)}>
                  <PortalInput
                    inputMode="decimal"
                    value={amount}
                    aria-label={`Valor por mês de ${moduleName(key)}`}
                    onChange={(e) => onChange(key, e.target.value)}
                  />
                </PortalField>
              ) : null}
            </div>
          )
        })}
      </div>
      {amounts.length > 0 && base > 0 ? (
        <p className="mt-3 text-sm text-text-secondary">
          Com tudo ligado: {money(price)}/mês. Com todos desligados: {money(base)}/mês.
        </p>
      ) : null}
    </div>
  )
}

function VersionSummary({ version, moduleName }: { version: OfferVersion; moduleName: (key: string) => string }) {
  return (
    <dl className="p-4 space-y-3 text-sm">
      <div>
        <dt className="text-text-muted text-xs">Versão</dt>
        <dd className="font-medium text-text-primary">
          {version.number} · publicada em {dateTime(version.publishedAtUtc)}
        </dd>
      </div>
      <div>
        <dt className="text-text-muted text-xs">Preço</dt>
        <dd className="font-medium text-text-primary">{priceLabel(version)}</dd>
      </div>
      <div>
        <dt className="text-text-muted text-xs">Trial</dt>
        <dd className="font-medium text-text-primary">{version.trialDays} dia(s)</dd>
      </div>
      <div>
        <dt className="text-text-muted text-xs">Módulos</dt>
        <dd className="text-text-primary">{(version.modules ?? []).map(moduleName).join(', ') || '—'}</dd>
      </div>
      {version.optionalModules?.length ? (
        <div>
          <dt className="text-text-muted text-xs">O cliente pode desligar</dt>
          <dd className="text-text-primary">
            {version.optionalModules.map((x) => `${x.name}: ${money(x.amount)}/mês`).join(' · ')}
            <span className="block text-xs text-text-muted">Com todos desligados: {money(version.basePriceAmount)}/mês</span>
          </dd>
        </div>
      ) : null}
      <div>
        <dt className="text-text-muted text-xs">Cotas por mês</dt>
        <dd className="text-text-primary">
          {(version.quotas ?? [])
            .map((q) => `${q.name}: ${q.unlimited ? 'ilimitada' : `${q.limit} ${q.unit}`}`)
            .join(' · ') || '—'}
        </dd>
      </div>
    </dl>
  )
}

function Check({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  disabled?: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-start gap-2 text-sm text-text-secondary">
      <input
        type="checkbox"
        className="mt-1"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="text-text-primary">{label}</span>
        {hint ? <span className="block font-mono text-[10px] text-text-muted">{hint}</span> : null}
      </span>
    </label>
  )
}
