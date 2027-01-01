import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalConfirmDialog from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import PortalCheck from '../../components/portal/forms/PortalCheck'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import OfferProfitabilityPanel from '../../components/portal/offers/OfferProfitabilityPanel'
import ProfitGoalFields from '../../components/portal/offers/ProfitGoalFields'
import SeparatePricesFields from '../../components/portal/offers/SeparatePricesFields'
import SiteBandsFields from '../../components/portal/offers/SiteBandsFields'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { Offer, OfferVersion, QuotaType, ShowcaseItem } from '../../portal/api/schema'
import { addonAmountError, cardPriceError, dateTime, money, number, offerStatus, parseAmount, priceRuleError, who } from '../../portal/format'
import { goalDraftFrom, goalFrom, INITIAL_PROFIT_GOAL, profitabilityInput, type GoalDraft } from '../../portal/profitability'
import { separateDraft, separateItems, separatePricesFrom, type SeparateDraft } from '../../portal/separatePrices'
import {
  EMPTY_SITE_BAND,
  SITE_PRODUCT,
  SITE_SUPPORT_MINUTES,
  SITE_TRIAL_DAYS,
  siteBandDrafts,
  siteBandsFrom,
  STOREFRONT_MODULE,
  SUGGESTED_STANDALONE_BANDS,
  type SiteBandDraft,
} from '../../portal/siteBands'
import { SUGGESTED_EXTRA_NUMBER_AMOUNT, WHATSAPP_NUMBERS_QUOTA } from '../../portal/whatsAppNumbers'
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
  /** Entre os opcionais, os vendidos à parte: fora do preço do plano, começam desligados e somam quando o cliente liga. */
  startsOff: string[]
  quotas: Record<string, QuotaDraft>
  siteBands: SiteBandDraft[]
  /** Valor por mês de cada número de WhatsApp a mais. Nulo: o plano não vende. */
  extraNumber: string | null
  separate: SeparateDraft
  /** Preço no cartão. Vazio: custa o mesmo que no Pix e no boleto. */
  cardPrice: string
}

const PRODUCTS_QUOTA = 'produtos'
const AI_RESPONSES_QUOTA = 'respostas_atendimento_ia_por_mes'
const ATTENDANCE_MODULE = 'war_room'

function termsFrom(version: OfferVersion | null | undefined): TermsDraft {
  return {
    price: version?.priceAmount != null ? String(version.priceAmount) : '',
    cardPrice: version?.cardPriceAmount != null ? String(version.cardPriceAmount) : '',
    onRequest: Boolean(version?.priceOnRequest),
    trialDays: String(version?.trialDays ?? 0),
    modules: [...(version?.modules ?? [])],
    optional: Object.fromEntries((version?.optionalModules ?? []).map((x) => [x.moduleKey ?? '', String(x.amount)])),
    startsOff: (version?.optionalModules ?? []).filter((x) => x.startsOff).map((x) => x.moduleKey ?? ''),
    quotas: Object.fromEntries(
      (version?.quotas ?? []).map((q) => [
        q.quotaKey ?? '',
        { limit: q.limit != null ? String(q.limit) : '', unlimited: q.unlimited },
      ])
    ),
    siteBands: siteBandDrafts(version?.siteBands),
    extraNumber: version?.extraWhatsAppNumberAmount != null ? String(version.extraWhatsAppNumberAmount) : null,
    separate: separateDraft(version),
  }
}

/** A vitrine vendida sozinha já abre com os valores aprovados; tudo pode ser mudado antes de criar o rascunho. */
function withStorefront(terms: TermsDraft): TermsDraft {
  const [first = EMPTY_SITE_BAND, ...others] = SUGGESTED_STANDALONE_BANDS
  return {
    ...terms,
    price: terms.price || first.amount,
    onRequest: false,
    modules: [...terms.modules.filter((key) => key !== STOREFRONT_MODULE), STOREFRONT_MODULE],
    siteBands: [first, ...others],
  }
}

type Confirm = 'publish' | 'new-version' | 'discard' | 'retire'

const CONFIRM_TEXT: Record<Confirm, { title: string; description: string; label: string; destructive?: boolean }> = {
  publish: {
    title: 'Publicar versão',
    description:
      'A versão em rascunho passa a valer para novas assinaturas e, se marcada, aparece na página de preços. Quem já assina continua na versão que contratou.',
    label: 'Publicar',
  },
  'new-version': {
    title: 'Criar versão nova',
    description: 'Abre um rascunho a partir da versão publicada. Nada muda para os clientes até você publicar.',
    label: 'Criar rascunho',
  },
  discard: {
    title: 'Descartar rascunho',
    description: 'As mudanças não publicadas deste plano são apagadas. A versão publicada continua valendo.',
    label: 'Descartar',
    destructive: true,
  },
  retire: {
    title: 'Aposentar plano',
    description:
      'O plano sai da página de preços e de novas assinaturas. Nada é apagado e quem já assina continua até trocar de plano. Não dá para desfazer.',
    label: 'Aposentar',
    destructive: true,
  },
}

const AVAILABILITY = [
  { value: 'included', label: 'Incluído' },
  { value: 'excluded', label: 'Não incluído' },
  { value: 'under_evaluation', label: 'Sob avaliação' },
]

/** Plano que ainda não foi gravado: a tela completa abre vazia e "Criar rascunho" grava tudo de uma vez. */
const NEW_PLAN: Offer = {
  id: '',
  productCode: '',
  code: '',
  name: '',
  description: null,
  displayOrder: 0,
  highlighted: false,
  showcaseVisible: false,
  status: 'draft',
  sellable: false,
  createdAtUtc: '',
  createdBy: null,
  updatedAtUtc: '',
  retiredAtUtc: null,
  retiredBy: null,
  publishedVersion: null,
  draftVersion: null,
  versions: [],
  showcaseItems: [],
} as unknown as Offer

type Presentation = { name: string; description: string; displayOrder: string; highlighted: boolean; showcaseVisible: boolean }
type Section = 'presentation' | 'terms' | 'items'

function presentationFrom(o: Offer): Presentation {
  return {
    name: o.name ?? '',
    description: o.description ?? '',
    displayOrder: String(o.displayOrder),
    highlighted: o.highlighted,
    showcaseVisible: o.showcaseVisible,
  }
}

/** JSON com as chaves em ordem: a mesma informação dá sempre o mesmo texto. */
function stableJson(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : v
  )
}

function itemsFrom(o: Offer): ShowcaseItem[] {
  return (o.showcaseItems ?? []).map((i) => ({ label: i.label, availability: i.availability, order: i.order }))
}

export default function PortalOfferDetailPage({ isNew = false }: { isNew?: boolean }) {
  const { offerId: routeOfferId = '' } = useParams()
  const offerId = isNew ? '' : routeOfferId
  const toast = usePortalToast()
  const navigate = useNavigate()
  const offer = useOffer(offerId)
  const { products } = useCatalogReference()
  const [identity, setIdentity] = useState({ productCode: '', code: '' })
  const { modules, quotaTypes } = useCatalogReference()
  const m = useOfferMutations()
  const savedGoal = useProfitGoal(offerId)
  const saveGoal = useSaveProfitGoal()
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const [presentation, setPresentation] = useState<Presentation>({ name: '', description: '', displayOrder: '0', highlighted: false, showcaseVisible: false })
  const [terms, setTerms] = useState<TermsDraft>(termsFrom(null))
  const [goal, setGoal] = useState<GoalDraft>(goalDraftFrom(isNew ? INITIAL_PROFIT_GOAL : null))
  const [items, setItems] = useState<ShowcaseItem[]>([])

  const o = isNew ? NEW_PLAN : offer.data
  useEffect(() => {
    if (isNew && !identity.productCode && products.data?.[0]?.code) {
      setIdentity((v) => ({ ...v, productCode: products.data?.[0]?.code ?? '' }))
    }
  }, [isNew, identity.productCode, products.data])

  // Cada cartão salva só a sua parte, mas qualquer salvamento recarrega o plano inteiro. O que foi salvo é trocado
  // pelo que voltou do servidor; o que a pessoa mexeu em outro cartão e ainda não salvou fica como está.
  const synced = useRef<{ offerId: string; presentation: string; terms: string; items: string } | null>(null)
  const reload = useRef<Set<Section>>(new Set())
  useEffect(() => {
    if (isNew) return
    if (!o) return
    const next = { presentation: presentationFrom(o), terms: termsFrom(o.draftVersion), items: itemsFrom(o) }
    const before = synced.current?.offerId === o.id ? synced.current : null
    const force = reload.current
    reload.current = new Set()
    const take = <T,>(section: Section, current: T, fresh: T): T =>
      !before || force.has(section) || stableJson(current) === before[section] ? fresh : current
    setPresentation((current) => take('presentation', current, next.presentation))
    setTerms((current) => take('terms', current, next.terms))
    setItems((current) => take('items', current, next.items))
    synced.current = {
      offerId: o.id,
      presentation: stableJson(next.presentation),
      terms: stableJson(next.terms),
      items: stableJson(next.items),
    }
  }, [o, isNew])

  useEffect(() => {
    if (savedGoal.data) setGoal(goalDraftFrom(savedGoal.data))
  }, [savedGoal.data])

  if (!isNew && offer.isLoading) return <PortalLoadingState label="Carregando plano…" />
  if (!isNew && (offer.isError || !o)) {
    return (
      <PortalErrorState
        message={offer.isError ? errorMessage(offer.error) : 'Plano não encontrado.'}
        onRetry={() => void offer.refetch()}
      />
    )
  }

  if (!o) return null
  const unsaved = (section: Section, value: unknown) =>
    !isNew && synced.current !== null && stableJson(value) !== synced.current[section]
  const moduleName = (key: string) => modules.data?.find((x) => x.key === key)?.name ?? key
  /** A vitrine é o próprio plano. Sem isso, ela só pode ser um adicional. */
  const sitePlan = terms.modules.includes(STOREFRONT_MODULE)
  const retired = o.status === 'retired'
  const draft = isNew ? { number: 1, missingQuotaKeys: [] as string[] } : o.draftVersion
  const status = offerStatus(o.status)
  const busy =
    m.publish.isPending || m.newVersion.isPending || m.discardDraft.isPending || m.retire.isPending || m.create.isPending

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

  /** Salva uma parte; quando o plano voltar do servidor, essa parte é recarregada mesmo que a pessoa tenha mexido. */
  async function saveSection<T>(section: Section, action: () => Promise<T>, ok: string) {
    reload.current.add(section)
    const saved = await run(action, ok)
    if (!saved) reload.current.delete(section)
    return saved
  }

  async function savePresentation() {
    await saveSection(
      'presentation',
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
    return (quotaTypes.data ?? []).filter((q) =>
      q.requiredModuleKey ? terms.modules.includes(q.requiredModuleKey) : !siteAnswersFor(q.key)
    )
  }

  /** Mesma regra do core (QuotaTypes): a faixa limita os produtos, e sem atendimento não há respostas de IA. */
  function siteAnswersFor(quotaKey: string | null): boolean {
    if (!sitePlan) return false
    return quotaKey === PRODUCTS_QUOTA || (quotaKey === AI_RESPONSES_QUOTA && !terms.modules.includes(ATTENDANCE_MODULE))
  }

  function siteTerms() {
    return { included: sitePlan, bands: terms.siteBands, price: terms.price, productsQuota: terms.quotas[PRODUCTS_QUOTA] }
  }

  /** Mesma regra do core (OfferTerms): só há número a mais quando o plano tem preço e um limite de números. */
  function canSellExtraNumbers(): boolean {
    return (
      !terms.onRequest &&
      visibleQuotaTypes().some((q) => q.key === WHATSAPP_NUMBERS_QUOTA) &&
      !terms.quotas[WHATSAPP_NUMBERS_QUOTA]?.unlimited
    )
  }

  const sellsExtraNumbers = () => canSellExtraNumbers() && terms.extraNumber !== null

  const itemsToSeparate = () => separateItems({ ...terms, extraNumber: sellsExtraNumbers() ? terms.extraNumber : null }, moduleName)

  /** Condições prontas para a API, ou nulo depois de avisar o que falta. */
  function termsBody() {
    const price = parseAmount(terms.price)
    if (!terms.onRequest && price === null) {
      toast.error('Informe o preço em reais (zero ou mais) ou marque "sob consulta".')
      return null
    }
    const optionalModules = terms.onRequest
      ? []
      : terms.modules
          .filter((key) => key in terms.optional)
          .map((key) => ({ moduleKey: key, amount: parseAmount(terms.optional[key]) ?? 0, startsOff: terms.startsOff.includes(key) }))
    if (optionalModules.some((x) => !(x.amount > 0))) {
      toast.error('Informe o valor por mês de cada módulo opcional ou vendido à parte.')
      return null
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
      return null
    }
    const site = siteBandsFrom(siteTerms())
    if (!terms.onRequest && 'error' in site) {
      toast.error(site.error)
      return null
    }
    const extraNumber = sellsExtraNumbers() ? parseAmount(terms.extraNumber ?? '') : null
    if (sellsExtraNumbers() && !extraNumber) {
      toast.error('Informe o valor por mês do número de WhatsApp a mais.')
      return null
    }
    if (cardPriceError(terms.cardPrice, terms.price, terms.onRequest)) {
      toast.error('Corrija o preço no cartão, ou deixe vazio para custar o mesmo.')
      return null
    }
    const separate = separatePricesFrom(terms.separate, itemsToSeparate())
    if ('error' in separate) {
      toast.error(separate.error)
      return null
    }
    return {
      priceAmount: terms.onRequest ? null : price,
      cardPriceAmount: terms.onRequest ? null : parseAmount(terms.cardPrice),
      trialDays: Number(terms.trialDays) || 0,
      modules: terms.modules,
      optionalModules,
      quotas,
      siteBands: terms.onRequest || 'error' in site ? [] : site.bands,
      extraWhatsAppNumberAmount: extraNumber,
      separatePrices: separate.prices,
    }
  }

  async function saveTerms() {
    const body = termsBody()
    if (!body) return
    const profitGoal = goalFrom(goal)
    if (savedGoal.data && !profitGoal) {
      toast.error('Preencha a meta de lucro com números. Clientes e minutos são números inteiros.')
      return
    }
    await saveSection(
      'terms',
      async () => {
        if (savedGoal.data && profitGoal) await saveGoal.mutateAsync({ offerId, goal: profitGoal })
        await m.updateDraftTerms.mutateAsync({ offerId, body })
      },
      'Condições do rascunho salvas.'
    )
  }

  /** Novo plano: grava apresentação, condições, meta de lucro e itens da página de preços como rascunho. */
  async function createPlan() {
    if (!identity.code.trim() || !presentation.name.trim()) {
      toast.error('Informe o código e o nome do plano.')
      return
    }
    const body = termsBody()
    if (!body) return
    const profitGoal = goalFrom(goal)
    if (!profitGoal) {
      toast.error('Preencha a meta de lucro com números. Clientes e minutos são números inteiros.')
      return
    }
    const cleaned = items
      .map((i, index) => ({ ...i, label: (i.label ?? '').trim(), order: index }))
      .filter((i) => i.label !== '')
    let created: Offer
    try {
      created = await m.create.mutateAsync({
        productCode: identity.productCode || products.data?.[0]?.code || '',
        code: identity.code.trim(),
        name: presentation.name.trim(),
        description: presentation.description.trim() || null,
        displayOrder: Number(presentation.displayOrder) || 0,
        highlighted: presentation.highlighted,
        showcaseVisible: presentation.showcaseVisible,
        terms: body,
      })
    } catch (e) {
      toast.error(errorMessage(e))
      return
    }
    // O plano já existe: se algo abaixo falhar, a tela dele abre e mostra o que ficou faltando.
    try {
      await saveGoal.mutateAsync({ offerId: created.id, goal: profitGoal })
      if (cleaned.length > 0) await m.replaceShowcaseItems.mutateAsync({ offerId: created.id, items: cleaned })
      toast.success('Plano criado como rascunho. Confira e publique quando estiver pronto.')
    } catch (e) {
      toast.error(`Plano criado, mas não salvei tudo: ${errorMessage(e)}`)
    }
    navigate(`/app/plans/${encodeURIComponent(created.id)}`, { replace: true })
  }

  async function saveItems() {
    const cleaned = items
      .map((i, index) => ({ ...i, label: (i.label ?? '').trim(), order: index }))
      .filter((i) => i.label !== '')
    await saveSection('items', () => m.replaceShowcaseItems.mutateAsync({ offerId, items: cleaned }), 'Itens da página de preços salvos.')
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
      retire: 'Plano aposentado.',
    }
    // Publicar, abrir versão nova ou descartar trocam o rascunho: as condições passam a ser as do servidor.
    await saveSection('terms', actions[confirm], messages[confirm])
    setConfirm(null)
  }

  function toggleModule(key: string) {
    if (key === STOREFRONT_MODULE) {
      setTerms((t) =>
        t.modules.includes(key) ? { ...t, modules: t.modules.filter((k) => k !== key), siteBands: [] } : withStorefront(t)
      )
      return
    }
    setTerms((t) => ({
      ...t,
      modules: t.modules.includes(key) ? t.modules.filter((k) => k !== key) : [...t.modules, key],
    }))
  }

  function chooseProduct(productCode: string) {
    setIdentity({ ...identity, productCode })
    if (productCode !== SITE_PRODUCT || sitePlan) return
    setTerms((t) => ({ ...withStorefront(t), trialDays: SITE_TRIAL_DAYS }))
    setGoal((g) => ({ ...g, supportMinutes: SITE_SUPPORT_MINUTES }))
  }

  function setOptional(key: string, amount: string | null) {
    setTerms((t) => {
      const { [key]: _removed, ...others } = t.optional
      return {
        ...t,
        optional: amount === null ? others : { ...others, [key]: amount },
        startsOff: amount === null ? t.startsOff.filter((x) => x !== key) : t.startsOff,
      }
    })
  }

  function setStartsOff(key: string, on: boolean) {
    setTerms((t) => ({ ...t, startsOff: on ? [...t.startsOff.filter((x) => x !== key), key] : t.startsOff.filter((x) => x !== key) }))
  }

  function setQuota(key: string, patch: Partial<QuotaDraft>) {
    setTerms((t) => ({
      ...t,
      quotas: { ...t.quotas, [key]: { ...(t.quotas[key] ?? { limit: '', unlimited: false }), ...patch } },
    }))
  }

  return (
    <div className="space-y-6">
      <Link to="/app/plans" className="text-sm text-data hover:underline inline-block mb-2">
        ← Voltar para Planos
      </Link>

      <PortalPageHeader
        title={isNew ? 'Novo plano' : o.name || 'Plano'}
        description={
          isNew
            ? 'Preencha tudo nesta tela. O plano nasce como rascunho: só vai para a página de preços e para clientes depois de publicado.'
            : `${o.code} · ${o.publishedVersion ? priceLabel(o.publishedVersion) : 'ainda não publicado'}`
        }
        kicker="Plano"
        actions={
          isNew ? (
            <>
              <PortalActionButton variant="primary" onClick={() => void createPlan()} disabled={busy}>
                {m.create.isPending ? 'Aguarde…' : 'Criar rascunho'}
              </PortalActionButton>
              <PortalActionButton variant="ghost" onClick={() => navigate('/app/plans')} disabled={busy}>
                Cancelar
              </PortalActionButton>
            </>
          ) : retired ? undefined : (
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

      <div className={isNew ? 'hidden' : 'flex flex-wrap items-center gap-3 text-sm'}>
        <PortalStatusBadge label={status.label} tone={status.tone} />
        {o.sellable && o.showcaseVisible ? <PortalStatusBadge label="Na página de preços" tone="data" /> : null}
        {retired ? (
          <span className="text-xs text-text-muted">
            Aposentado em {dateTime(o.retiredAtUtc)} por {o.retiredBy ?? '—'}
          </span>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PortalDataCard title="Apresentação">
          <div className="p-4 space-y-4">
            {isNew ? (
              <>
                <PortalField label="Produto">
                  <PortalSelect
                    value={identity.productCode}
                    onChange={(e) => chooseProduct(e.target.value)}
                    options={(products.data ?? []).map((p) => ({ value: p.code ?? '', label: p.name ?? p.code ?? '' }))}
                  />
                </PortalField>
                <PortalField label="Código" hint="Estável, minúsculo, sem espaço. Ex.: profissional. Não muda depois.">
                  <PortalInput value={identity.code} onChange={(e) => setIdentity({ ...identity, code: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 40) })} />
                </PortalField>
              </>
            ) : (
              <p className="text-xs text-text-muted">Vale na hora, para todas as versões. Não muda preço nem o que foi contratado.</p>
            )}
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
            <PortalField label="Ordem na página de preços">
              <PortalInput
                inputMode="numeric"
                value={presentation.displayOrder}
                disabled={retired}
                onChange={(e) => setPresentation({ ...presentation, displayOrder: e.target.value })}
              />
            </PortalField>
            <PortalCheck
              label="Aparece na página de preços"
              checked={presentation.showcaseVisible}
              disabled={retired}
              onChange={(v) => setPresentation({ ...presentation, showcaseVisible: v })}
            />
            <PortalCheck
              label="Destacar como recomendado"
              checked={presentation.highlighted}
              disabled={retired}
              onChange={(v) => setPresentation({ ...presentation, highlighted: v })}
            />
            {!retired && !isNew ? (
              <div className="flex flex-wrap items-center gap-3">
                <PortalActionButton onClick={() => void savePresentation()} disabled={m.updatePresentation.isPending}>
                  Salvar apresentação
                </PortalActionButton>
                {unsaved('presentation', presentation) ? <UnsavedNote /> : null}
              </div>
            ) : null}
          </div>
        </PortalDataCard>

        <PortalDataCard title={isNew ? 'Antes de publicar' : 'Versão publicada'}>
          {isNew ? (
            <div className="p-4 space-y-2 text-sm text-text-secondary">
              <p>Depois de criar o rascunho, confira o cálculo de lucro e clique em Publicar versão 1.</p>
              <p>Para publicar: preço inteiro terminado em 7, pelo menos um módulo, todas as cotas definidas, e valores dos módulos opcionais, da vitrine junto com o plano, do número a mais e das cobranças separadas múltiplos de 10. Assim todo total termina em 7.</p>
            </div>
          ) : o.publishedVersion ? (
            <VersionSummary version={o.publishedVersion} moduleName={moduleName} />
          ) : (
            <p className="p-4 text-sm text-text-secondary">
              Ainda não publicada. Este plano não aparece na página de preços e não pode ser atribuído a clientes.
            </p>
          )}
        </PortalDataCard>
      </div>

      {draft && !retired ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
          <PortalDataCard title={isNew ? 'Preço, módulos e cotas' : `Condições do rascunho · versão ${draft.number}`}>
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

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <PortalField
                  label="Preço por mês (R$)"
                  hint="No Pix e no boleto. Preço inteiro terminado em 7 (ex.: 377)."
                  error={priceRuleError(terms.price, terms.onRequest)}
                >
                  <PortalInput
                    inputMode="decimal"
                    value={terms.price}
                    disabled={terms.onRequest}
                    onChange={(e) => setTerms({ ...terms, price: e.target.value })}
                  />
                </PortalField>
                <PortalField
                  label="Preço por mês no cartão (R$)"
                  hint="Vazio: custa o mesmo no cartão. A diferença vale só para o plano, não para os opcionais."
                  error={cardPriceError(terms.cardPrice, terms.price, terms.onRequest)}
                >
                  <PortalInput
                    inputMode="decimal"
                    value={terms.cardPrice}
                    disabled={terms.onRequest}
                    onChange={(e) => setTerms({ ...terms, cardPrice: e.target.value })}
                  />
                </PortalField>
                <PortalField label="Dias de trial">
                  <PortalInput
                    inputMode="numeric"
                    value={terms.trialDays}
                    onChange={(e) => setTerms({ ...terms, trialDays: e.target.value })}
                  />
                </PortalField>
                <div className="pt-6">
                  <PortalCheck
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
                    <PortalCheck
                      key={mod.key}
                      label={mod.name ?? mod.key ?? ''}
                      hint={mod.key ?? undefined}
                      checked={terms.modules.includes(mod.key ?? '')}
                      onChange={() => toggleModule(mod.key ?? '')}
                    />
                  ))}
                </div>
              </div>

              {!terms.onRequest && terms.modules.some((key) => key !== STOREFRONT_MODULE) ? (
                <OptionalModulesFields
                  terms={terms}
                  moduleKeys={(modules.data ?? []).map((x) => x.key ?? '').filter((key) => key !== STOREFRONT_MODULE && terms.modules.includes(key))}
                  moduleName={moduleName}
                  onChange={setOptional}
                  onStartsOff={setStartsOff}
                />
              ) : null}

              {terms.onRequest ? null : (
                <SiteBandsFields
                  included={sitePlan}
                  bands={terms.siteBands}
                  price={terms.price}
                  productsQuota={terms.quotas[PRODUCTS_QUOTA]?.limit ?? ''}
                  onChange={(siteBands) => setTerms((t) => ({ ...t, siteBands }))}
                />
              )}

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
                          inputMode="numeric"
                          value={value.limit}
                          disabled={value.unlimited}
                          aria-label={`Limite de ${q.name}`}
                          onChange={(e) => setQuota(q.key ?? '', { limit: e.target.value })}
                        />
                        <PortalCheck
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

              {canSellExtraNumbers() ? (
                <div>
                  <p className="text-sm font-medium text-text-primary">Número de WhatsApp a mais</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    O cliente contrata sozinho, em Integrações, quando já usa todos os números do plano. Não aumenta a cota de
                    respostas de IA.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[260px_220px] sm:items-start">
                    <PortalCheck
                      label="O cliente pode contratar números a mais"
                      checked={terms.extraNumber !== null}
                      onChange={(v) => setTerms((t) => ({ ...t, extraNumber: v ? SUGGESTED_EXTRA_NUMBER_AMOUNT : null }))}
                    />
                    {terms.extraNumber !== null ? (
                      <PortalField label="Valor por mês de cada um (R$)" error={addonAmountError(terms.extraNumber)}>
                        <PortalInput
                          inputMode="decimal"
                          value={terms.extraNumber}
                          aria-label="Valor por mês de cada número de WhatsApp a mais"
                          onChange={(e) => {
                            const extraNumber = e.target.value
                            setTerms((t) => ({ ...t, extraNumber }))
                          }}
                        />
                      </PortalField>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <SeparatePricesFields
                items={itemsToSeparate()}
                draft={terms.separate}
                onChange={(separate) => setTerms((t) => ({ ...t, separate }))}
              />

              {savedGoal.isError ? (
                <PortalErrorState message={errorMessage(savedGoal.error)} onRetry={() => void savedGoal.refetch()} />
              ) : (
                <ProfitGoalFields goal={goal} disabled={!isNew && !savedGoal.data} onChange={setGoal} />
              )}

              {isNew ? (
                <PortalActionButton variant="primary" onClick={() => void createPlan()} disabled={busy}>
                  {m.create.isPending ? 'Aguarde…' : 'Criar rascunho'}
                </PortalActionButton>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <PortalActionButton
                    variant="primary"
                    onClick={() => void saveTerms()}
                    disabled={m.updateDraftTerms.isPending || saveGoal.isPending}
                  >
                    Salvar condições
                  </PortalActionButton>
                  {unsaved('terms', terms) ? <UnsavedNote /> : null}
                </div>
              )}
            </div>
          </PortalDataCard>
          <OfferProfitabilityPanel
            input={profitabilityInput(
              {
                price: terms.price,
                onRequest: terms.onRequest,
                optionalAmounts: terms.modules.filter((key) => key in terms.optional && !terms.startsOff.includes(key)).map((key) => terms.optional[key]),
                quotas: Object.fromEntries(visibleQuotaTypes().map((q) => [q.key ?? '', terms.quotas[q.key ?? '']])),
                site: siteTerms(),
              },
              goal
            )}
          />
          {terms.modules.some((key) => key in terms.optional && terms.startsOff.includes(key)) ? (
            <p className="mt-2 text-sm text-text-secondary" data-testid="profitability-apart-note">
              Esta conta não inclui os itens vendidos à parte:{' '}
              {terms.modules
                .filter((key) => key in terms.optional && terms.startsOff.includes(key))
                .map((key) => `${moduleName(key)} (+ ${money(parseAmount(terms.optional[key]) ?? 0)}/mês)`)
                .join(' e ')}
              . Eles só trazem receita e custo quando o cliente liga. O custo deles (a IA que escreve os textos e a guarda do vídeo)
              ainda não é medido por este painel.
            </p>
          ) : null}
        </div>
      ) : null}

      <PortalDataCard title="Itens da página de preços">
        <div className="p-4 space-y-3">
          <p className="text-xs text-text-muted">A tabela de recursos que o cliente vê ao comparar os planos.</p>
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
            <div className="flex flex-wrap items-center gap-2">
              <PortalActionButton
                onClick={() => setItems([...items, { label: '', availability: 'included', order: items.length }])}
              >
                Adicionar item
              </PortalActionButton>
              {isNew ? null : (
                <PortalActionButton onClick={() => void saveItems()} disabled={m.replaceShowcaseItems.isPending}>
                  Salvar itens
                </PortalActionButton>
              )}
              {unsaved('items', items) ? <UnsavedNote /> : null}
            </div>
          ) : null}
        </div>
      </PortalDataCard>

      {isNew ? null : (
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
            { id: 'created', header: 'Criada', render: (v) => `${dateTime(v.createdAtUtc)} · ${who(v.createdBy)}` },
            {
              id: 'published',
              header: 'Publicada',
              render: (v) => (v.publishedAtUtc ? `${dateTime(v.publishedAtUtc)} · ${v.publishedBy ?? '—'}` : '—'),
            },
          ]}
        />
      </PortalDataCard>
      )}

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
  onStartsOff,
}: {
  terms: TermsDraft
  moduleKeys: string[]
  moduleName: (key: string) => string
  onChange: (key: string, amount: string | null) => void
  onStartsOff: (key: string, on: boolean) => void
}) {
  const optionalKeys = terms.modules.filter((key) => key in terms.optional)
  const amountOf = (key: string) => parseAmount(terms.optional[key]) ?? 0
  const amounts = optionalKeys.filter((key) => !terms.startsOff.includes(key)).map(amountOf)
  const apart = optionalKeys.filter((key) => terms.startsOff.includes(key))
  const price = parseAmount(terms.price) ?? 0
  const base = price - amounts.reduce((sum, amount) => sum + amount, 0)
  return (
    <div>
      <p className="text-sm font-medium text-text-primary">Módulos que o cliente pode desligar ou comprar à parte</p>
      <p className="text-xs text-text-muted mt-0.5">
        Sem marcar "Vendido à parte", o módulo vem ligado: o valor já está dentro do preço do plano e sai da mensalidade quando o
        cliente desliga. Marcando, ele fica fora do preço do plano, começa desligado e soma o valor à mensalidade quando o cliente liga
        dentro do sistema.
      </p>
      <div className="mt-3 space-y-3">
        {moduleKeys.map((key) => {
          const amount = terms.optional[key]
          const optional = amount !== undefined
          return (
            <div key={key} className="grid gap-3 sm:grid-cols-[260px_220px_1fr] sm:items-start">
              <PortalCheck label={moduleName(key)} checked={optional} onChange={(v) => onChange(key, v ? '' : null)} />
              {optional ? (
                <PortalField label="Valor por mês (R$)" error={addonAmountError(amount)}>
                  <PortalInput
                    inputMode="decimal"
                    value={amount}
                    aria-label={`Valor por mês de ${moduleName(key)}`}
                    onChange={(e) => onChange(key, e.target.value)}
                  />
                </PortalField>
              ) : null}
              {optional ? (
                <PortalCheck
                  label={`Vendido à parte: ${moduleName(key)} começa desligado`}
                  checked={terms.startsOff.includes(key)}
                  onChange={(v) => onStartsOff(key, v)}
                />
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
      {apart.length > 0 && price > 0 ? (
        <p className="mt-2 text-sm text-text-secondary">
          Vendidos à parte: {apart.map((key) => `${moduleName(key)} + ${money(amountOf(key))}/mês`).join(' · ')}. Com todos eles
          ligados, o cliente paga {money(price + apart.reduce((sum, key) => sum + amountOf(key), 0))}/mês.
        </p>
      ) : null}
    </div>
  )
}

function separateSummary({ separatePrices: prices, optionalModules }: OfferVersion): string {
  if (!prices) return 'O cliente paga tudo em uma cobrança só'
  return [
    ...(optionalModules ?? []).map((x) => `${x.name}: ${money(prices.modules?.[x.moduleKey ?? ''])}/mês`),
    ...(prices.siteBands ?? []).map((amount) => `Vitrine: ${money(amount)}/mês`),
    ...(prices.extraWhatsAppNumber == null ? [] : [`Número de WhatsApp a mais: ${money(prices.extraWhatsAppNumber)}/mês cada`]),
  ].join(' · ')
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
        {version.cardPriceAmount != null && version.cardPriceAmount !== version.priceAmount ? (
          <dd className="text-xs text-text-muted">No cartão: {money(version.cardPriceAmount)}/mês</dd>
        ) : null}
      </div>
      <div>
        <dt className="text-text-muted text-xs">Trial</dt>
        <dd className="font-medium text-text-primary">{version.trialDays} dia(s)</dd>
      </div>
      <div>
        <dt className="text-text-muted text-xs">Módulos</dt>
        <dd className="text-text-primary">{(version.modules ?? []).map(moduleName).join(', ') || '—'}</dd>
      </div>
      {version.optionalModules?.some((x) => !x.startsOff) ? (
        <div>
          <dt className="text-text-muted text-xs">O cliente pode desligar</dt>
          <dd className="text-text-primary">
            {version.optionalModules.filter((x) => !x.startsOff).map((x) => `${x.name}: ${money(x.amount)}/mês`).join(' · ')}
            <span className="block text-xs text-text-muted">Com todos desligados: {money(version.basePriceAmount)}/mês</span>
          </dd>
        </div>
      ) : null}
      {version.optionalModules?.some((x) => x.startsOff) ? (
        <div>
          <dt className="text-text-muted text-xs">Vendidos à parte (começam desligados)</dt>
          <dd className="text-text-primary">
            {version.optionalModules.filter((x) => x.startsOff).map((x) => `${x.name}: + ${money(x.amount)}/mês`).join(' · ')}
          </dd>
        </div>
      ) : null}
      {version.siteBands?.length ? (
        <div>
          <dt className="text-text-muted text-xs">
            {version.modules?.includes(STOREFRONT_MODULE) ? 'Faixas da vitrine' : 'Vitrine como adicional'}
          </dt>
          <dd className="text-text-primary">
            {version.siteBands.map((b) => `Até ${number(b.activeProducts)} produtos: ${money(b.amount)}/mês`).join(' · ')}
          </dd>
        </div>
      ) : null}
      {version.extraWhatsAppNumberAmount != null ? (
        <div>
          <dt className="text-text-muted text-xs">Número de WhatsApp a mais</dt>
          <dd className="text-text-primary">{money(version.extraWhatsAppNumberAmount)}/mês cada</dd>
        </div>
      ) : null}
      {version.basePriceAmount != null && !version.modules?.includes(STOREFRONT_MODULE) ? (
        <div>
          <dt className="text-text-muted text-xs">Cobrança separada</dt>
          <dd className="text-text-primary">{separateSummary(version)}</dd>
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

/** Cada cartão salva só a sua parte: o aviso mostra onde ainda há mudança por salvar. */
function UnsavedNote() {
  return <span className="text-xs text-warning">Alterações não salvas neste cartão.</span>
}
