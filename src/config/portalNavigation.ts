export type PortalNavItem = {
  to: string
  label: string
  /** Rótulo no menu recolhido (rail) — deve ser único e legível. */
  shortLabel: string
}

export type PortalNavGroup = {
  id: string
  label: string
  items: PortalNavItem[]
}

/** Fonte única de verdade — sidebar desktop, drawer mobile e auditoria de rotas. */
export const PORTAL_NAV_GROUPS: PortalNavGroup[] = [
  {
    id: 'overview',
    label: 'Visão geral',
    items: [{ to: '/app/dashboard', label: 'Painel', shortLabel: 'Home' }],
  },
  {
    id: 'clients',
    label: 'Clientes',
    items: [{ to: '/app/tenants', label: 'Clientes', shortLabel: 'Cli' }],
  },
  {
    id: 'catalog',
    label: 'Catálogo',
    items: [
      { to: '/app/offers', label: 'Ofertas', shortLabel: 'Ofe' },
      { to: '/app/modules', label: 'Módulos', shortLabel: 'Mód' },
      { to: '/app/costs', label: 'Custos da operação', shortLabel: 'Cus' },
    ],
  },
  {
    id: 'finance',
    label: 'Financeiro',
    items: [{ to: '/app/billing', label: 'Cobrança', shortLabel: 'Cob' }],
  },
  {
    id: 'team',
    label: 'Acesso',
    items: [{ to: '/app/team', label: 'Equipe INFTEC', shortLabel: 'Eqp' }],
  },
  {
    id: 'system',
    label: 'Sistema',
    items: [
      { to: '/app/diagnostics', label: 'Diagnóstico', shortLabel: 'Diag' },
      { to: '/app/settings', label: 'Preferências do Console', shortLabel: 'Pref' },
    ],
  },
]

export const PORTAL_NAV_ITEMS: PortalNavItem[] = PORTAL_NAV_GROUPS.flatMap((g) => g.items)

/** Rotas registradas no router — detalhe/redirects não entram no menu principal. */
export const PORTAL_APP_ROUTES = [
  '/app/dashboard',
  '/app/tenants',
  '/app/tenants/:tenantId',
  '/app/offers',
  '/app/offers/:offerId',
  '/app/modules',
  '/app/costs',
  '/app/billing',
  '/app/team',
  '/app/diagnostics',
  '/app/settings',
] as const

export const PORTAL_MODULES = [
  {
    title: 'Clientes',
    description: 'Situação comercial de cada cliente, oferta, faturas e suspensão com motivo.',
    to: '/app/tenants',
  },
  {
    title: 'Ofertas',
    description: 'Catálogo do SaleFast: preço, trial, módulos e cotas, com versões e publicação.',
    to: '/app/offers',
  },
  {
    title: 'Cobrança',
    description: 'Faturas de todos os clientes, com situação e totais.',
    to: '/app/billing',
  },
  {
    title: 'Equipe INFTEC',
    description: 'Quem tem acesso ao back-office; dar e tirar acesso.',
    to: '/app/team',
  },
] as const

export const PORTAL_SIDEBAR_WIDTH = 260
export const PORTAL_SIDEBAR_COLLAPSED_WIDTH = 80
