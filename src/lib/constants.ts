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
  tagline: 'Seu cliente chama às dez da noite e já tem resposta.',
  summary:
    'A IA atende no WhatsApp, Instagram e Messenger, tira as dúvidas e mostra quem está pronto para comprar. A sua equipe entra para fechar a venda.',
  siteUrl: DOMAINS.SALEFAST_SITE_URL,
  appUrl: DOMAINS.SALEFAST_APP_URL,
} as const

export const VITRINE = {
  name: 'Vitrine',
  tagline: 'Seu cliente se encanta antes da primeira conversa.',
  summary:
    'Um site bonito, com a sua marca e as fotos do que você vende. Seu cliente busca, filtra, encontra o que procura e chama no WhatsApp.',
  path: '/vitrine',
  questionsPath: '/vitrine/duvidas',
  /** A mesma Vitrine, apresentada como módulo do SaleFast. */
  withSaleFastUrl: `${DOMAINS.SALEFAST_SITE_URL}/vitrine`,
} as const

/** Serviço feito pela equipe, para qualquer site. Sem preço publicado por enquanto. */
export const SEO = {
  name: 'SEO',
  path: '/servicos/seo',
} as const

export const PORTAL_LABELS = {
  inftecPortal: 'Portal INFTEC',
  salefastApp: 'SaleFast App',
  salefastSite: 'Site SaleFast',
  apiPlatform: 'API Platform',
} as const
