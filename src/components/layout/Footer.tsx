import { Link } from 'react-router-dom'
import { COMPANY, PRODUCT, SEO, VITRINE } from '../../lib/constants'
import { DOMAINS } from '../../config/domains'
import { BUSINESS_PARAM, BUSINESSES } from '../../features/vitrine/vitrineModels'

const legalLinks = [
  { to: '/privacidade', label: 'Privacidade' },
  { to: '/termos', label: 'Termos de uso' },
  { to: '/remocao-de-dados', label: 'Remoção de dados' },
  { to: '/cookies', label: 'Cookies' },
]

export default function Footer() {
  return (
    <footer className="border-t border-border bg-bg-primary py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr_1.2fr]">
          <div className="col-span-2 lg:col-span-1">
            <p className="text-sm font-semibold text-text-primary">{COMPANY.legalName}</p>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">{COMPANY.shortDescription}</p>
            <p className="mt-4 text-xs text-text-muted">CNPJ {COMPANY.cnpj}</p>
            <p className="mt-1 text-xs text-text-muted">{COMPANY.city}</p>
            <p className="mt-1 text-xs text-text-muted">{COMPANY.email}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-4">INFTEC</p>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link to="/empresa" className="hover:text-text-primary">Empresa</Link></li>
              <li><Link to="/produtos" className="hover:text-text-primary">Produtos</Link></li>
              <li><Link to="/ecossistema" className="hover:text-text-primary">Ecossistema</Link></li>
              <li><Link to="/seguranca" className="hover:text-text-primary">Segurança</Link></li>
              <li><Link to="/contato" className="hover:text-text-primary">Contato</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-4">Produtos</p>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link to="/vitrine" className="hover:text-text-primary">
                  {VITRINE.name}
                </Link>
              </li>
              <li>
                <a href={PRODUCT.siteUrl} target="_blank" rel="noopener noreferrer" className="hover:text-text-primary">
                  {PRODUCT.name} ↗
                </a>
              </li>
            </ul>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-4 mt-8">Serviços</p>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link to={SEO.path} className="hover:text-text-primary">
                  {SEO.name}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-4">Seu negócio</p>
            <ul className="space-y-2 text-sm text-text-secondary">
              {BUSINESSES.map(({ segment, nome }) => (
                <li key={segment}>
                  <Link to={`/vitrine?${BUSINESS_PARAM}=${segment}#exemplos`} className="hover:text-text-primary">
                    {nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-4">Legal</p>
            <ul className="space-y-2 text-sm text-text-secondary">
              {legalLinks.map((l) => (
                <li key={l.to}><Link to={l.to} className="hover:text-text-primary">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border space-y-3 text-xs text-text-muted">
          <p>
            {VITRINE.name} e {PRODUCT.name} são produtos desenvolvidos e operados por {COMPANY.legalName}.
          </p>
          <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
            <p>© {new Date().getFullYear()} {COMPANY.name}</p>
            <p className="font-mono">{DOMAINS.INFTEC_SITE_URL.replace('https://', '')}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
