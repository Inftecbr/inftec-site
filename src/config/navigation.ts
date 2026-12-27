import { DOMAINS } from './domains'

export type HeaderLink = { label: string; href: string; external?: boolean }

export const HEADER_LINKS: HeaderLink[] = [
  { label: 'Vitrine', href: '/vitrine' },
  { label: 'SaleFast', href: DOMAINS.SALEFAST_SITE_URL, external: true },
  { label: 'Empresa', href: '/empresa' },
  { label: 'Segurança', href: '/seguranca' },
  { label: 'Contato', href: '/contato' },
]
