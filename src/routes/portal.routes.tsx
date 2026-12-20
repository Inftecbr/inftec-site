import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'

// The back-office (/app) is used only by the INFTEC team. Its code is loaded on demand, so visitors of
// the public site never download it.
const PortalLayout = lazy(() => import('../pages/portal/PortalLayout'))
const PortalDashboardPage = lazy(() => import('../pages/portal/PortalDashboardPage'))
const PortalUsersPage = lazy(() => import('../pages/portal/PortalUsersPage'))
const PortalTenantsPage = lazy(() => import('../pages/portal/PortalTenantsPage'))
const PortalTenantDetailPage = lazy(() => import('../pages/portal/PortalTenantDetailPage'))
const PortalPlansPage = lazy(() => import('../pages/portal/PortalPlansPage'))
const PortalFeaturesPage = lazy(() => import('../pages/portal/PortalFeaturesPage'))
const PortalBillingPage = lazy(() => import('../pages/portal/PortalBillingPage'))
const PortalIntegrationsPage = lazy(() => import('../pages/portal/PortalIntegrationsPage'))
const PortalDiagnosticsPage = lazy(() => import('../pages/portal/PortalDiagnosticsPage'))
const PortalSettingsPage = lazy(() => import('../pages/portal/PortalSettingsPage'))

const fallback = (
  <div className="py-24 text-center text-sm text-text-muted">Carregando…</div>
)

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
          <Route path="users" element={onDemand(<PortalUsersPage />)} />
          <Route path="tenants" element={onDemand(<PortalTenantsPage />)} />
          <Route path="tenants/:tenantId" element={onDemand(<PortalTenantDetailPage />)} />
          <Route path="plans" element={onDemand(<PortalPlansPage />)} />
          <Route path="features" element={onDemand(<PortalFeaturesPage />)} />
          <Route path="billing" element={onDemand(<PortalBillingPage />)} />
          <Route path="subscriptions" element={<Navigate to="/app/tenants" replace />} />
          <Route path="integrations" element={onDemand(<PortalIntegrationsPage />)} />
          <Route path="diagnostics" element={onDemand(<PortalDiagnosticsPage />)} />
          <Route path="settings" element={onDemand(<PortalSettingsPage />)} />
        </Route>
      </Route>
    </>
  )
}
