import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, useParams } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'

// The back-office (/app) is used only by the INFTEC team. Its code is loaded on demand, so visitors of
// the public site never download it.
const PortalLayout = lazy(() => import('../pages/portal/PortalLayout'))
const PortalDashboardPage = lazy(() => import('../pages/portal/PortalDashboardPage'))
const PortalTenantsPage = lazy(() => import('../pages/portal/PortalTenantsPage'))
const PortalTenantDetailPage = lazy(() => import('../pages/portal/PortalTenantDetailPage'))
const PortalOffersPage = lazy(() => import('../pages/portal/PortalOffersPage'))
const PortalOfferDetailPage = lazy(() => import('../pages/portal/PortalOfferDetailPage'))
const PortalModulesPage = lazy(() => import('../pages/portal/PortalModulesPage'))
const PortalProfilesPage = lazy(() => import('../pages/portal/PortalProfilesPage'))
const PortalOperatingCostsPage = lazy(() => import('../pages/portal/PortalOperatingCostsPage'))
const PortalMessagePricePage = lazy(() => import('../pages/portal/PortalMessagePricePage'))
const PortalBillingPage = lazy(() => import('../pages/portal/PortalBillingPage'))
const PortalTeamPage = lazy(() => import('../pages/portal/PortalTeamPage'))
const PortalDiagnosticsPage = lazy(() => import('../pages/portal/PortalDiagnosticsPage'))
const PortalSettingsPage = lazy(() => import('../pages/portal/PortalSettingsPage'))

const fallback = (
  <div className="py-24 text-center text-sm text-text-muted">Carregando…</div>
)

/** O menu chamava "Ofertas" até 23/12/2026; links antigos continuam abrindo o plano. */
function OldOfferAddress() {
  const { offerId = '' } = useParams()
  return <Navigate to={`/app/plans/${encodeURIComponent(offerId)}`} replace />
}

function onDemand(element: ReactNode) {
  return <Suspense fallback={fallback}>{element}</Suspense>
}

export function portalRoutes() {
  return (
    <>
      <Route path="/app" element={<ProtectedRoute />}>
        <Route element={onDemand(<PortalLayout />)}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={onDemand(<PortalDashboardPage />)} />
          <Route path="tenants" element={onDemand(<PortalTenantsPage />)} />
          <Route path="tenants/:tenantId" element={onDemand(<PortalTenantDetailPage />)} />
          <Route path="plans" element={onDemand(<PortalOffersPage />)} />
          <Route path="plans/new" element={onDemand(<PortalOfferDetailPage isNew />)} />
          <Route path="plans/:offerId" element={onDemand(<PortalOfferDetailPage />)} />
          <Route path="modules" element={onDemand(<PortalModulesPage />)} />
          <Route path="profiles" element={onDemand(<PortalProfilesPage />)} />
          <Route path="costs" element={onDemand(<PortalOperatingCostsPage />)} />
          <Route path="whatsapp-price" element={onDemand(<PortalMessagePricePage />)} />
          <Route path="billing" element={onDemand(<PortalBillingPage />)} />
          <Route path="team" element={onDemand(<PortalTeamPage />)} />
          <Route path="diagnostics" element={onDemand(<PortalDiagnosticsPage />)} />
          <Route path="settings" element={onDemand(<PortalSettingsPage />)} />
          {/* Endereços antigos */}
          <Route path="offers" element={<Navigate to="/app/plans" replace />} />
          <Route path="offers/:offerId" element={<OldOfferAddress />} />
          <Route path="features" element={<Navigate to="/app/modules" replace />} />
          <Route path="users" element={<Navigate to="/app/team" replace />} />
          <Route path="subscriptions" element={<Navigate to="/app/tenants" replace />} />
          <Route path="integrations" element={<Navigate to="/app/diagnostics" replace />} />
          {/* Endereço que não existe no back-office: volta para o painel em vez de uma tela vazia. */}
          <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
        </Route>
      </Route>
    </>
  )
}
