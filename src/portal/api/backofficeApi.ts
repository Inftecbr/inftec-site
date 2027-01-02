import type { ApiClient } from '../../lib/api/apiClient'
import type {
  ActivatePlanResult,
  AssignPlanRequest,
  CourtesyGrant,
  CourtesyStatus,
  TenantOptionalModules,
  TenantSitePlan,
  BackofficeHealth,
  BackofficeMe,
  BackofficeOverview,
  BillingAlert,
  CatalogModule,
  CatalogProduct,
  CreateOfferRequest,
  Invoice,
  InvoicePage,
  InvoiceSituation,
  Offer,
  OfferTermsRequest,
  OperatingCosts,
  OperatingCostsRequest,
  Outage,
  OutageCredit,
  OutageRequest,
  PaymentFormRequest,
  Profitability,
  ProfitabilityRequest,
  ProfileTemplate,
  ProfileTemplates,
  ProfitGoal,
  QuotaType,
  RefundRequest,
  SavedBillingAlert,
  SaveProfileTemplateRequest,
  SaveWhatsAppMessagePriceRequest,
  ShowcaseItem,
  TeamMember,
  TenantAction,
  TenantDetail,
  TenantLifecycleResult,
  TenantPage,
  TenantRefunds,
  TenantStatusFilter,
  UpdateOfferPresentationRequest,
  WhatsAppMessagePrices,
} from './schema'

/** Rotas do back-office no core. O cliente sempre vem da URL; nada age na organização do operador. */
const enc = encodeURIComponent

function query(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

async function data<T>(promise: Promise<{ data: T }>): Promise<T> {
  return (await promise).data
}

export type TenantSearch = { search?: string; status?: TenantStatusFilter; page: number; pageSize: number }
export type InvoiceSearch = {
  situation?: InvoiceSituation
  yearMonth?: number
  tenantId?: string
  page: number
  pageSize: number
}

export const backofficeApi = {
  // Equipe e painel
  me: (c: ApiClient) => data(c.get<BackofficeMe>('/backoffice/me')),
  overview: (c: ApiClient) => data(c.get<BackofficeOverview>('/backoffice/overview')),
  health: (c: ApiClient) => data(c.get<BackofficeHealth>('/backoffice/health')),
  team: (c: ApiClient, includeRevoked: boolean) =>
    data(c.get<TeamMember[]>(`/backoffice/team${query({ includeRevoked })}`)),
  grantTeam: (c: ApiClient, email: string) => data(c.post<TeamMember>('/backoffice/team', { email })),
  revokeTeam: (c: ApiClient, identityId: string) => data(c.delete<void>(`/backoffice/team/${enc(identityId)}`)),

  // Clientes
  tenants: (c: ApiClient, s: TenantSearch) => data(c.get<TenantPage>(`/tenants${query(s)}`)),
  tenant: (c: ApiClient, tenantId: string) => data(c.get<TenantDetail>(`/tenants/${enc(tenantId)}`)),
  tenantHistory: (c: ApiClient, tenantId: string) =>
    data(c.get<TenantAction[]>(`/tenants/${enc(tenantId)}/history${query({ take: 50 })}`)),
  activateOffer: (c: ApiClient, tenantId: string, request: Partial<AssignPlanRequest>) =>
    data(c.post<ActivatePlanResult>(`/tenants/${enc(tenantId)}/plan`, request)),
  optionalModules: (c: ApiClient, tenantId: string) =>
    data(c.get<TenantOptionalModules>(`/tenants/${enc(tenantId)}/optional-modules`)),
  sitePlan: (c: ApiClient, tenantId: string) => data(c.get<TenantSitePlan>(`/tenants/${enc(tenantId)}/site-plan`)),
  courtesy: (c: ApiClient, tenantId: string) => data(c.get<CourtesyStatus>(`/tenants/${enc(tenantId)}/courtesy`)),
  grantCourtesy: (c: ApiClient, tenantId: string, offerId: string, endsAtUtc: string, reason: string) =>
    data(c.post<CourtesyGrant>(`/tenants/${enc(tenantId)}/courtesy`, { offerId, endsAtUtc, reason })),
  revokeCourtesy: (c: ApiClient, tenantId: string, reason: string) =>
    data(c.post<CourtesyGrant>(`/tenants/${enc(tenantId)}/courtesy/revoke`, { reason })),
  suspendTenant: (c: ApiClient, tenantId: string, reason: string) =>
    data(c.post<TenantLifecycleResult>(`/tenants/${enc(tenantId)}/suspend`, { reason })),
  reactivateTenant: (c: ApiClient, tenantId: string, reason: string) =>
    data(c.post<TenantLifecycleResult>(`/tenants/${enc(tenantId)}/reactivate`, { reason })),

  // Cobrança
  invoices: (c: ApiClient, s: InvoiceSearch) => data(c.get<InvoicePage>(`/billing/admin/invoices${query(s)}`)),
  generateInvoice: (c: ApiClient, tenantId: string, yearMonth: number) =>
    data(c.post<Invoice>(`/tenants/${enc(tenantId)}/billing/invoices/generate${query({ yearMonth })}`)),
  markInvoicePaid: (c: ApiClient, tenantId: string, invoiceId: string, externalReference: string) =>
    data(
      c.post<unknown>(`/tenants/${enc(tenantId)}/billing/invoices/${enc(invoiceId)}/internal-pay`, {
        externalReference: externalReference || null,
      })
    ),

  paymentFormRequests: (c: ApiClient) => data(c.get<PaymentFormRequest[]>('/backoffice/payment-form-requests')),
  decidePaymentFormRequest: (c: ApiClient, tenantId: string, requestId: string, approve: boolean, note: string) =>
    data(
      c.post<void>(`/tenants/${enc(tenantId)}/payment-form-requests/${enc(requestId)}/decision`, {
        approve,
        note: note || null,
      })
    ),

  refunds: (c: ApiClient, tenantId: string) => data(c.get<TenantRefunds>(`/tenants/${enc(tenantId)}/refunds`)),
  refundInvoice: (c: ApiClient, tenantId: string, body: RefundRequest) =>
    data(c.post<TenantRefunds>(`/tenants/${enc(tenantId)}/refunds`, body)),
  markRefundMade: (c: ApiClient, tenantId: string, refundId: string) =>
    data(c.post<TenantRefunds>(`/tenants/${enc(tenantId)}/refunds/${enc(refundId)}/made`)),
  payOutCredit: (c: ApiClient, tenantId: string, requestId: string) =>
    data(c.post<TenantRefunds>(`/tenants/${enc(tenantId)}/refunds/credit`, { requestId })),

  billingAlert: (c: ApiClient) => data(c.get<BillingAlert>('/backoffice/billing-alert')),
  saveBillingAlert: (c: ApiClient, email: string) => data(c.put<SavedBillingAlert>('/backoffice/billing-alert', { email })),

  outages: (c: ApiClient) => data(c.get<Outage[]>('/backoffice/outages')),
  proposeOutage: (c: ApiClient, body: OutageRequest) => data(c.post<Outage>('/backoffice/outages', body)),
  outageCredits: (c: ApiClient, outageId: string) =>
    data(c.get<OutageCredit[]>(`/backoffice/outages/${enc(outageId)}/credits`)),
  decideOutage: (c: ApiClient, outageId: string, approve: boolean) =>
    data(c.post<void>(`/backoffice/outages/${enc(outageId)}/decision`, { approve })),

  // Catálogo
  products: (c: ApiClient) => data(c.get<CatalogProduct[]>('/catalog/products')),
  modules: (c: ApiClient) => data(c.get<CatalogModule[]>('/catalog/modules')),
  quotaTypes: (c: ApiClient) => data(c.get<QuotaType[]>('/catalog/quota-types')),
  offers: (c: ApiClient, productCode?: string) => data(c.get<Offer[]>(`/catalog/offers${query({ productCode })}`)),
  offer: (c: ApiClient, offerId: string) => data(c.get<Offer>(`/catalog/offers/${enc(offerId)}`)),
  createOffer: (c: ApiClient, body: CreateOfferRequest) => data(c.post<Offer>('/catalog/offers', body)),
  updatePresentation: (c: ApiClient, offerId: string, body: UpdateOfferPresentationRequest) =>
    data(c.put<Offer>(`/catalog/offers/${enc(offerId)}`, body)),
  updateDraftTerms: (c: ApiClient, offerId: string, body: OfferTermsRequest) =>
    data(c.put<Offer>(`/catalog/offers/${enc(offerId)}/draft`, body)),
  discardDraft: (c: ApiClient, offerId: string) => data(c.delete<Offer>(`/catalog/offers/${enc(offerId)}/draft`)),
  replaceShowcaseItems: (c: ApiClient, offerId: string, items: ShowcaseItem[]) =>
    data(c.put<Offer>(`/catalog/offers/${enc(offerId)}/showcase-items`, { items })),
  publishOffer: (c: ApiClient, offerId: string) => data(c.post<Offer>(`/catalog/offers/${enc(offerId)}/publish`)),
  newOfferVersion: (c: ApiClient, offerId: string) => data(c.post<Offer>(`/catalog/offers/${enc(offerId)}/versions`)),
  retireOffer: (c: ApiClient, offerId: string) => data(c.post<Offer>(`/catalog/offers/${enc(offerId)}/retire`)),

  // Preço da Meta por mensagem do WhatsApp
  messagePrices: (c: ApiClient) => data(c.get<WhatsAppMessagePrices>('/whatsapp-message-prices')),
  saveMessagePrice: (c: ApiClient, body: SaveWhatsAppMessagePriceRequest) =>
    data(c.put<WhatsAppMessagePrices>('/whatsapp-message-prices', body)),
  confirmMessagePrice: (c: ApiClient) => data(c.post<WhatsAppMessagePrices>('/whatsapp-message-prices/confirm')),
  deleteMessagePrice: (c: ApiClient, validFrom: string) =>
    data(c.delete<WhatsAppMessagePrices>(`/whatsapp-message-prices/${enc(validFrom)}`)),

  // Perfis que cada empresa nova recebe
  profileTemplates: (c: ApiClient) => data(c.get<ProfileTemplates>('/profile-templates')),
  saveProfileTemplate: (c: ApiClient, code: string | null, body: SaveProfileTemplateRequest) =>
    data(
      code
        ? c.put<ProfileTemplate>(`/profile-templates/${enc(code)}`, body)
        : c.post<ProfileTemplate>('/profile-templates', body),
    ),
  copyProfileTemplate: (c: ApiClient, code: string) =>
    data(c.post<{ companies: number }>(`/profile-templates/${enc(code)}/copy-to-companies`)),

  // Lucro das ofertas (interno da equipe)
  operatingCosts: (c: ApiClient) => data(c.get<OperatingCosts>('/catalog/operating-costs')),
  saveOperatingCosts: (c: ApiClient, body: OperatingCostsRequest) =>
    data(c.put<OperatingCosts>('/catalog/operating-costs', body)),
  profitGoal: (c: ApiClient, offerId: string) => data(c.get<ProfitGoal>(`/catalog/offers/${enc(offerId)}/profit-goal`)),
  saveProfitGoal: (c: ApiClient, offerId: string, body: ProfitGoal) =>
    data(c.put<ProfitGoal>(`/catalog/offers/${enc(offerId)}/profit-goal`, body)),
  profitability: (c: ApiClient, body: ProfitabilityRequest) =>
    data(c.post<Profitability>('/catalog/profitability', body)),
}
