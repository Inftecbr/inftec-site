import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usePortalApiClient } from '../../hooks/usePortalApiClient'
import type { ApiClient } from '../../lib/api/apiClient'
import { backofficeApi, type InvoiceSearch, type TenantSearch } from '../api/backofficeApi'
import type {
  AssignPlanRequest,
  CreateOfferRequest,
  OfferTermsRequest,
  OperatingCostsRequest,
  ProfitabilityRequest,
  OutageRequest,
  ProfitGoal,
  RefundRequest,
  SaveProfileTemplateRequest,
  SaveWhatsAppMessagePriceRequest,
  ShowcaseItem,
  UpdateOfferPresentationRequest,
  WhatsAppMessagePrices,
} from '../api/schema'
import { portalKeys } from './keys'

// ---- Equipe, painel e diagnóstico ----

export function useBackofficeMe() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.me(), queryFn: () => backofficeApi.me(client), staleTime: 60_000, retry: 1 })
}

export function useBackofficeOverview() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.overview(), queryFn: () => backofficeApi.overview(client) })
}

/** Os clientes que pedem outra troca da forma de pagamento no mesmo mês. Um inftec-core anterior responde com erro. */
export function usePaymentFormRequests() {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.paymentFormRequests(),
    queryFn: () => backofficeApi.paymentFormRequests(client),
    retry: false,
  })
}

export function useDecidePaymentFormRequest() {
  const client = usePortalApiClient()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { tenantId: string; requestId: string; approve: boolean; note: string }) =>
      backofficeApi.decidePaymentFormRequest(client, input.tenantId, input.requestId, input.approve, input.note),
    // Também depois de um erro: outra pessoa da equipe pode ter respondido antes.
    onSettled: () => queryClient.invalidateQueries({ queryKey: portalKeys.paymentFormRequests() }),
  })
}

/** Faturas pagas, devoluções e desconto guardado de um cliente. Um inftec-core anterior responde com erro. */
export function useTenantRefunds(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.refunds(tenantId),
    queryFn: () => backofficeApi.refunds(client, tenantId),
    enabled: Boolean(tenantId),
    retry: false,
  })
}

export function useRefundMutations(tenantId: string) {
  const client = usePortalApiClient()
  const queryClient = useQueryClient()
  // Também depois de um erro: o valor que dá para devolver pode ter mudado.
  const onSettled = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: portalKeys.tenants.refunds(tenantId) }),
      queryClient.invalidateQueries({ queryKey: portalKeys.tenants.history(tenantId) }),
    ])
  return {
    refund: useMutation({ mutationFn: (body: RefundRequest) => backofficeApi.refundInvoice(client, tenantId, body), onSettled }),
    markMade: useMutation({ mutationFn: (refundId: string) => backofficeApi.markRefundMade(client, tenantId, refundId), onSettled }),
    payOutCredit: useMutation({ mutationFn: (requestId: string) => backofficeApi.payOutCredit(client, tenantId, requestId), onSettled }),
  }
}

/** Quem da equipe recebe os alertas de cobrança. */
export function useBillingAlert() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.billingAlert(), queryFn: () => backofficeApi.billingAlert(client), retry: false })
}

export function useSaveBillingAlert() {
  const client = usePortalApiClient()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (email: string) => backofficeApi.saveBillingAlert(client, email),
    onSuccess: ({ email }) => queryClient.setQueryData(portalKeys.billingAlert(), { email }),
  })
}

/** As vezes em que o sistema ficou fora do ar por falha nossa. */
export function useOutages() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.outages.all(), queryFn: () => backofficeApi.outages(client), retry: false })
}

/** Quanto cada cliente ganha de desconto com a parada. */
export function useOutageCredits(outageId: string | undefined) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.outages.credits(outageId ?? ''),
    queryFn: () => backofficeApi.outageCredits(client, outageId ?? ''),
    enabled: Boolean(outageId),
    staleTime: 0,
    retry: false,
  })
}

export function useOutageMutations() {
  const client = usePortalApiClient()
  const queryClient = useQueryClient()
  const onSettled = () => queryClient.invalidateQueries({ queryKey: portalKeys.outages.all() })
  return {
    propose: useMutation({ mutationFn: (body: OutageRequest) => backofficeApi.proposeOutage(client, body), onSettled }),
    decide: useMutation({
      mutationFn: (input: { outageId: string; approve: boolean }) => backofficeApi.decideOutage(client, input.outageId, input.approve),
      onSettled: () => {
        void queryClient.invalidateQueries({ queryKey: portalKeys.tenants.all() })
        return onSettled()
      },
    }),
  }
}

export function useBackofficeHealth() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.health(), queryFn: () => backofficeApi.health(client), staleTime: 15_000 })
}

export function useTeam(includeRevoked: boolean) {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.team(includeRevoked), queryFn: () => backofficeApi.team(client, includeRevoked) })
}

export function useTeamMutations() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: [...portalKeys.all, 'team'] })
    void qc.invalidateQueries({ queryKey: portalKeys.overview() })
  }
  return {
    grant: useMutation({ mutationFn: (email: string) => backofficeApi.grantTeam(client, email), onSuccess: refresh }),
    revoke: useMutation({
      mutationFn: (identityId: string) => backofficeApi.revokeTeam(client, identityId),
      onSuccess: refresh,
    }),
  }
}

// ---- Clientes ----

export function useTenants(search: TenantSearch) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.list(search),
    queryFn: () => backofficeApi.tenants(client, search),
    placeholderData: keepPreviousData,
  })
}

export function useTenant(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.detail(tenantId),
    queryFn: () => backofficeApi.tenant(client, tenantId),
    enabled: Boolean(tenantId),
  })
}

export function useTenantHistory(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.history(tenantId),
    queryFn: () => backofficeApi.tenantHistory(client, tenantId),
    enabled: Boolean(tenantId),
  })
}

export function useTenantCourtesy(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.courtesy(tenantId),
    queryFn: () => backofficeApi.courtesy(client, tenantId),
    enabled: Boolean(tenantId),
  })
}

export function useTenantOptionalModules(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.optionalModules(tenantId),
    queryFn: () => backofficeApi.optionalModules(client, tenantId),
    enabled: Boolean(tenantId),
  })
}

export function useTenantSitePlan(tenantId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.tenants.sitePlan(tenantId),
    queryFn: () => backofficeApi.sitePlan(client, tenantId),
    enabled: Boolean(tenantId),
  })
}

export function useTenantMutations(tenantId: string) {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: portalKeys.tenants.all() })
    void qc.invalidateQueries({ queryKey: portalKeys.invoices.all() })
    void qc.invalidateQueries({ queryKey: portalKeys.overview() })
  }
  return {
    activateOffer: useMutation({
      mutationFn: (request: Partial<AssignPlanRequest>) => backofficeApi.activateOffer(client, tenantId, request),
      onSuccess: refresh,
    }),
    grantCourtesy: useMutation({
      mutationFn: (input: { offerId: string; endsAtUtc: string; reason: string }) =>
        backofficeApi.grantCourtesy(client, tenantId, input.offerId, input.endsAtUtc, input.reason),
      onSuccess: refresh,
    }),
    revokeCourtesy: useMutation({
      mutationFn: (reason: string) => backofficeApi.revokeCourtesy(client, tenantId, reason),
      onSuccess: refresh,
    }),
    suspend: useMutation({
      mutationFn: (reason: string) => backofficeApi.suspendTenant(client, tenantId, reason),
      onSuccess: refresh,
    }),
    reactivate: useMutation({
      mutationFn: (reason: string) => backofficeApi.reactivateTenant(client, tenantId, reason),
      onSuccess: refresh,
    }),
    generateInvoice: useMutation({
      mutationFn: (yearMonth: number) => backofficeApi.generateInvoice(client, tenantId, yearMonth),
      onSuccess: refresh,
    }),
  }
}

// ---- Cobrança ----

export function useInvoices(search: InvoiceSearch) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.invoices.list(search),
    queryFn: () => backofficeApi.invoices(client, search),
    placeholderData: keepPreviousData,
  })
}

export function useMarkInvoicePaid() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { tenantId: string; invoiceId: string; externalReference: string }) =>
      backofficeApi.markInvoicePaid(client, v.tenantId, v.invoiceId, v.externalReference),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: portalKeys.invoices.all() })
      void qc.invalidateQueries({ queryKey: portalKeys.tenants.all() })
      void qc.invalidateQueries({ queryKey: portalKeys.overview() })
    },
  })
}

// ---- Catálogo ----

export function useCatalogReference() {
  const client = usePortalApiClient()
  const products = useQuery({
    queryKey: portalKeys.catalog.products(),
    queryFn: () => backofficeApi.products(client),
    staleTime: 5 * 60_000,
  })
  const modules = useQuery({
    queryKey: portalKeys.catalog.modules(),
    queryFn: () => backofficeApi.modules(client),
    staleTime: 5 * 60_000,
  })
  const quotaTypes = useQuery({
    queryKey: portalKeys.catalog.quotaTypes(),
    queryFn: () => backofficeApi.quotaTypes(client),
    staleTime: 5 * 60_000,
  })
  return { products, modules, quotaTypes }
}

export function useOffers() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.catalog.offers(), queryFn: () => backofficeApi.offers(client) })
}

export function useOffer(offerId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.catalog.offer(offerId),
    queryFn: () => backofficeApi.offer(client, offerId),
    enabled: Boolean(offerId),
  })
}

export function useOfferMutations() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: portalKeys.catalog.all() })
    void qc.invalidateQueries({ queryKey: portalKeys.overview() })
  }
  return {
    create: useMutation({ mutationFn: (body: CreateOfferRequest) => backofficeApi.createOffer(client, body), onSuccess: refresh }),
    updatePresentation: useMutation({
      mutationFn: (v: { offerId: string; body: UpdateOfferPresentationRequest }) =>
        backofficeApi.updatePresentation(client, v.offerId, v.body),
      onSuccess: refresh,
    }),
    updateDraftTerms: useMutation({
      mutationFn: (v: { offerId: string; body: OfferTermsRequest }) =>
        backofficeApi.updateDraftTerms(client, v.offerId, v.body),
      onSuccess: refresh,
    }),
    replaceShowcaseItems: useMutation({
      mutationFn: (v: { offerId: string; items: ShowcaseItem[] }) =>
        backofficeApi.replaceShowcaseItems(client, v.offerId, v.items),
      onSuccess: refresh,
    }),
    publish: useMutation({ mutationFn: (offerId: string) => backofficeApi.publishOffer(client, offerId), onSuccess: refresh }),
    newVersion: useMutation({ mutationFn: (offerId: string) => backofficeApi.newOfferVersion(client, offerId), onSuccess: refresh }),
    discardDraft: useMutation({ mutationFn: (offerId: string) => backofficeApi.discardDraft(client, offerId), onSuccess: refresh }),
    retire: useMutation({ mutationFn: (offerId: string) => backofficeApi.retireOffer(client, offerId), onSuccess: refresh }),
  }
}

// ---- Preço da Meta por mensagem do WhatsApp ----

export function useMessagePrices() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.messagePrices(), queryFn: () => backofficeApi.messagePrices(client) })
}

function useMessagePriceChange<T>(change: (client: ApiClient, value: T) => Promise<WhatsAppMessagePrices>) {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (value: T) => change(client, value),
    onSuccess: (prices) => qc.setQueryData(portalKeys.messagePrices(), prices),
  })
}

export const useSaveMessagePrice = () =>
  useMessagePriceChange<SaveWhatsAppMessagePriceRequest>((client, body) => backofficeApi.saveMessagePrice(client, body))
export const useConfirmMessagePrice = () => useMessagePriceChange<void>((client) => backofficeApi.confirmMessagePrice(client))
export const useDeleteMessagePrice = () =>
  useMessagePriceChange<string>((client, validFrom) => backofficeApi.deleteMessagePrice(client, validFrom))

// ---- Perfis que cada empresa nova recebe ----

export function useProfileTemplates() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.profileTemplates(), queryFn: () => backofficeApi.profileTemplates(client) })
}

export function useProfileTemplateMutations() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  const onSuccess = () => void qc.invalidateQueries({ queryKey: portalKeys.profileTemplates() })
  return {
    save: useMutation({
      mutationFn: (input: { code: string | null; body: SaveProfileTemplateRequest }) =>
        backofficeApi.saveProfileTemplate(client, input.code, input.body),
      onSuccess,
    }),
    copy: useMutation({ mutationFn: (code: string) => backofficeApi.copyProfileTemplate(client, code), onSuccess }),
  }
}

// ---- Lucro das ofertas ----

export function useOperatingCosts() {
  const client = usePortalApiClient()
  return useQuery({ queryKey: portalKeys.profit.costs(), queryFn: () => backofficeApi.operatingCosts(client) })
}

export function useSaveOperatingCosts() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: OperatingCostsRequest) => backofficeApi.saveOperatingCosts(client, body),
    onSuccess: () => void qc.invalidateQueries({ queryKey: portalKeys.profit.all() }),
  })
}

export function useProfitGoal(offerId: string) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.profit.goal(offerId),
    queryFn: () => backofficeApi.profitGoal(client, offerId),
    enabled: Boolean(offerId),
  })
}

export function useSaveProfitGoal() {
  const client = usePortalApiClient()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { offerId: string; goal: ProfitGoal }) => backofficeApi.saveProfitGoal(client, v.offerId, v.goal),
    onSuccess: (goal, v) => qc.setQueryData(portalKeys.profit.goal(v.offerId), goal),
  })
}

/** Nulo enquanto falta algum número. O resultado anterior fica na tela enquanto o novo chega. */
export function useProfitability(request: ProfitabilityRequest | null) {
  const client = usePortalApiClient()
  return useQuery({
    queryKey: portalKeys.profit.result(request),
    queryFn: () => backofficeApi.profitability(client, request!),
    enabled: request !== null,
    placeholderData: keepPreviousData,
    retry: false,
  })
}
