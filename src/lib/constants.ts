/** @deprecated Prefer importing from `config/domains` and `config/navigation` */
import { DOMAINS, INFTEC_PORTAL_URL } from '../config/domains'

export const URLS = {
  inftecSite: DOMAINS.INFTEC_SITE_URL,
  inftecPortal: INFTEC_PORTAL_URL,
  salefastSite: DOMAINS.SALEFAST_SITE_URL,
  salefastApp: DOMAINS.SALEFAST_APP_URL,
  status: DOMAINS.STATUS_PLATFORM_URL,
  docs: DOMAINS.DOCS_PLATFORM_URL,
} as const

export const COMPANY = {
  name: 'INFTEC Tecnologia Ltda',
  legalName: 'INFTEC TECNOLOGIA LTDA',
  brand: 'INFTEC',
  cnpj: '47.281.110/0001-32',
  city: 'São Paulo – SP',
  email: 'contato@inftec.com.br',
  legalEmail: 'juridico@inftec.com.br',
  privacyEmail: 'privacidade@inftec.com.br',
  supportEmail: 'suporte@inftec.com.br',
  securityEmail: 'security@inftec.com.br',
  siteUrl: DOMAINS.INFTEC_SITE_URL,
  portalUrl: INFTEC_PORTAL_URL,
  portalPath: DOMAINS.INFTEC_PORTAL_PATH,
  ogImage: 'https://inftec.com.br/og-image.png',
  slogan: 'Produtos SaaS próprios, evolução contínua.',
  positioning:
    'Empresa SaaS que cria, opera e evolui produtos próprios para o mercado corporativo — com portfólio em expansão sob a marca INFTEC.',
  shortDescription:
    'Empresa SaaS: produtos próprios, ecossistema integrado e evolução contínua orientada a clientes.',
} as const

export const PRODUCT = {
  name: 'SaleFast',
  summary: 'Atendimento com IA no WhatsApp, Instagram e Messenger, com a sua equipe acompanhando cada venda.',
  siteUrl: DOMAINS.SALEFAST_SITE_URL,
  appUrl: DOMAINS.SALEFAST_APP_URL,
} as const

export const VITRINE = {
  name: 'Vitrine',
  summary: 'O site da sua empresa com os seus produtos: fotos, busca, filtros e contato pelo WhatsApp.',
  path: '/vitrine',
  questionsPath: '/vitrine/duvidas',
  /** A mesma Vitrine, apresentada como módulo do SaleFast. */
  withSaleFastUrl: `${DOMAINS.SALEFAST_SITE_URL}/vitrine`,
} as const

export const PORTAL_LABELS = {
  inftecPortal: 'Portal INFTEC',
  salefastApp: 'SaleFast App',
  salefastSite: 'Site SaleFast',
  apiPlatform: 'API Platform',
} as const
