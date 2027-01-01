/**
 * Tipos do back-office gerados do OpenAPI "inftec-portal" do core.
 * Regenerar: npm run generate:portal-types (usa openapi/inftec-portal.swagger.json).
 */
import type { components } from '../../types/portal/openapi'

type Schemas = components['schemas']

export type BackofficeMe = Schemas['BackofficeMeDto']
export type BackofficeOverview = Schemas['BackofficeOverviewDto']
export type BackofficeHealth = Schemas['BackofficeHealthDto']
export type TeamMember = Schemas['BackofficeTeamMember']

export type TenantPage = Schemas['TenantCommercialOverviewPage']
export type TenantItem = Schemas['TenantCommercialOverviewItem']
export type TenantDetail = Schemas['TenantCommercialDetail']
export type TenantAction = Schemas['BackofficeAction']
export type TenantLifecycleResult = Schemas['TenantLifecycleResultDto']
export type ActivatePlanResult = Schemas['ActivateCommercialPlanResult']
export type CourtesyStatus = Schemas['CourtesyStatusDto']
export type CourtesyGrant = Schemas['CourtesyGrantDto']

export type InvoicePage = Schemas['BackofficeInvoicePageDto']
export type InvoiceRow = Schemas['BackofficeInvoiceDto']
export type TenantOptionalModules = Schemas['ContractedOptionalModulesDto']
export type TenantSitePlan = Schemas['ContractedSitePlanDto']
export type InvoiceTotals = Schemas['InvoiceTotals']
export type Invoice = Schemas['Invoice']

export type Offer = Schemas['OfferDto']
export type OfferVersion = Schemas['OfferVersionDto']
export type OfferQuota = Schemas['OfferQuotaDto']
export type SiteBand = Schemas['SiteBandDto']
export type SeparatePrices = Schemas['SeparatePricesDto']
export type AssignPlanRequest = Schemas['AssignTenantPlanRequestDto']
export type WhatsAppNumbersOverPlan = Schemas['WhatsAppNumbersOverPlanDto']
export type OfferTermsRequest = Schemas['OfferTermsRequest']
export type CreateOfferRequest = Schemas['CreateOfferRequest']
export type UpdateOfferPresentationRequest = Schemas['UpdateOfferPresentationRequest']
export type ShowcaseItem = Schemas['ShowcaseItemRequest']
export type CatalogModule = Schemas['CatalogModuleDto']
export type CatalogProduct = Schemas['CatalogProductDto']
export type QuotaType = Schemas['QuotaTypeDto']
export type OperatingCosts = Schemas['OperatingCostsDto']
export type OperatingCostsRequest = Schemas['OperatingCostsRequest']
export type ProfitGoal = Schemas['ProfitGoalDto']
export type Profitability = Schemas['ProfitabilityDto']
export type ProfitabilityRequest = Schemas['ProfitabilityRequest']

/** Pedido de quem já trocou a forma de pagamento neste mês e quer trocar de novo. */
export type PaymentFormRequest = {
  id: string
  tenantId: string
  tenantName: string | null
  /** Para qual forma o cliente quer trocar. */
  to: 'card' | 'package'
  reason: string
  requestedAtUtc: string
}

/** Quanto a Meta cobra do cliente por mensagem do WhatsApp. As datas vêm sem hora: AAAA-MM-DD. */
export type WhatsAppMessagePrice = { validFrom: string; amount: number; sourceUrl: string; checkedOn: string }
export type WhatsAppMessagePrices = {
  current: WhatsAppMessagePrice
  /** Do mais antigo ao mais novo. */
  all: WhatsAppMessagePrice[]
  /** Ninguém conferiu a tabela da Meta neste mês. */
  needsCheck: boolean
}
export type SaveWhatsAppMessagePriceRequest = Omit<WhatsAppMessagePrice, 'checkedOn'>

export type InvoiceSituation = 'pending' | 'overdue' | 'paid' | 'cancelled'
export type TenantStatusFilter = 'trial' | 'active' | 'suspended' | 'expired'
