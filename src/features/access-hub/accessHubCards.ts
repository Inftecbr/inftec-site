import { DOMAINS } from '../../config/domains'
import { runtimeEnv } from '../../lib/envConfig'
import type { AccessHubCardModel } from './types'

export const ACCESS_HUB_CARDS: AccessHubCardModel[] = [
  {
    id: 'portal-inftec',
    title: 'Portal INFTEC',
    description: 'Console administrativo: governança multi-tenant, configuração e administração institucional.',
    href: DOMAINS.INFTEC_PORTAL_PATH,
    external: false,
    domainLabel: 'inftec.com.br/app',
    portalLogin: true,
  },
  ...(runtimeEnv.vitrineAccountUrl
    ? [
        {
          id: 'vitrine',
          title: 'Vitrine',
          description: 'Para quem contratou a Vitrine: produtos, visual do site e assinatura.',
          href: `${runtimeEnv.vitrineAccountUrl}/login`,
          external: true,
          domainLabel: runtimeEnv.vitrineAccountUrl.replace('https://', ''),
        },
      ]
    : []),
  {
    id: 'salefast-app',
    title: 'SaleFast App',
    description: 'Aplicação autenticada dos clientes do produto SaleFast — operação comercial diária.',
    href: DOMAINS.SALEFAST_APP_URL,
    external: true,
    domainLabel: 'app.salefast.com.br',
  },
  {
    id: 'developers',
    title: 'Developers / Docs',
    description: 'Documentação de APIs, contratos e integrações do ecossistema INFTEC.',
    href: DOMAINS.DOCS_PLATFORM_URL,
    external: true,
    domainLabel: 'docs.inftec.com.br',
  },
]
