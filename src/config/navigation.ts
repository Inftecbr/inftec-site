import { PRODUCT, SEO, VITRINE } from '../lib/constants'

export type HeaderLink = { label: string; href: string; external?: boolean }
export type HeaderProduct = HeaderLink & { description: string }

export const HEADER_PRODUCTS: HeaderProduct[] = [
  { label: VITRINE.name, href: VITRINE.path, description: VITRINE.tagline },
  { label: PRODUCT.name, href: PRODUCT.siteUrl, description: PRODUCT.tagline, external: true },
]

export const HEADER_LINKS: HeaderLink[] = [
  { label: 'Serviços', href: SEO.path },
  { label: 'Empresa', href: '/empresa' },
  { label: 'Segurança', href: '/seguranca' },
  { label: 'Contato', href: '/contato' },
]
