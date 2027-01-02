import type { InvoiceSearch, TenantSearch } from '../api/backofficeApi'
import type { ProfitabilityRequest } from '../api/schema'

export const portalKeys = {
  all: ['portal'] as const,
  me: () => [...portalKeys.all, 'me'] as const,
  overview: () => [...portalKeys.all, 'overview'] as const,
  paymentFormRequests: () => [...portalKeys.all, 'payment-form-requests'] as const,
  billingAlert: () => [...portalKeys.all, 'billing-alert'] as const,
  outages: {
    all: () => [...portalKeys.all, 'outages'] as const,
    credits: (outageId: string) => [...portalKeys.outages.all(), 'credits', outageId] as const,
  },
  health: () => [...portalKeys.all, 'health'] as const,
  team: (includeRevoked: boolean) => [...portalKeys.all, 'team', includeRevoked] as const,
  tenants: {
    all: () => [...portalKeys.all, 'tenants'] as const,
    list: (search: TenantSearch) => [...portalKeys.tenants.all(), 'list', search] as const,
    detail: (tenantId: string) => [...portalKeys.tenants.all(), 'detail', tenantId] as const,
    history: (tenantId: string) => [...portalKeys.tenants.all(), 'history', tenantId] as const,
    optionalModules: (tenantId: string) => [...portalKeys.tenants.all(), 'optional-modules', tenantId] as const,
    sitePlan: (tenantId: string) => [...portalKeys.tenants.all(), 'site-plan', tenantId] as const,
    refunds: (tenantId: string) => [...portalKeys.tenants.all(), 'refunds', tenantId] as const,
    courtesy: (tenantId: string) => [...portalKeys.tenants.all(), 'courtesy', tenantId] as const,
  },
  invoices: {
    all: () => [...portalKeys.all, 'invoices'] as const,
    list: (search: InvoiceSearch) => [...portalKeys.invoices.all(), 'list', search] as const,
  },
  catalog: {
    all: () => [...portalKeys.all, 'catalog'] as const,
    products: () => [...portalKeys.catalog.all(), 'products'] as const,
    modules: () => [...portalKeys.catalog.all(), 'modules'] as const,
    quotaTypes: () => [...portalKeys.catalog.all(), 'quota-types'] as const,
    offers: () => [...portalKeys.catalog.all(), 'offers'] as const,
    offer: (offerId: string) => [...portalKeys.catalog.all(), 'offer', offerId] as const,
  },
  messagePrices: () => [...portalKeys.all, 'message-prices'] as const,
  profileTemplates: () => [...portalKeys.all, 'profile-templates'] as const,
  profit: {
    all: () => [...portalKeys.all, 'profit'] as const,
    costs: () => [...portalKeys.profit.all(), 'costs'] as const,
    goal: (offerId: string) => [...portalKeys.profit.all(), 'goal', offerId] as const,
    result: (request: ProfitabilityRequest | null) => [...portalKeys.profit.all(), 'result', request] as const,
  },
}
