import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import logoSvg from '../../assets/images/logo/inftec-logo.svg'
import Button from '../ui/Button'
import { HEADER_LINKS, type HeaderLink } from '../../config/navigation'
import ProductsMenu, { ProductsList } from './ProductsMenu'
import { useAccessHub } from '../../features/access-hub/AccessHubContext'

function MenuLink({ link, className }: { link: HeaderLink; className: string }) {
  return link.external ? (
    <a href={link.href} className={className} target="_blank" rel="noopener noreferrer">
      {link.label}
    </a>
  ) : (
    <NavLink to={link.href} className={({ isActive }) => `${className} ${isActive ? 'text-text-primary' : ''}`}>
      {link.label}
    </NavLink>
  )
}

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  const { open: openAccessHub } = useAccessHub()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false)
          }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [mobileOpen])

  return (
    <header ref={headerRef} className="fixed top-0 left-0 right-0 z-50 h-[72px] border-b border-border bg-bg-deep/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center lg:w-56" aria-label="INFTEC">
          <img src={logoSvg} alt="" className="h-10 w-auto sm:h-[46px]" />
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Principal">
          <ProductsMenu />
          {HEADER_LINKS.map((link) => (
            <MenuLink key={link.label} link={link} className="py-2.5 text-[15px] font-semibold text-text-soft hover:text-text-primary" />
          ))}
        </nav>

        <div className="hidden lg:flex w-56 items-center justify-end">
          <Button variant="secondary" onClick={openAccessHub}>
            Entrar
          </Button>
        </div>

        <button type="button" className="lg:hidden p-2" aria-expanded={mobileOpen} aria-label="Menu" onClick={() => setMobileOpen((v) => !v)}>
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileOpen ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden absolute top-[72px] left-4 right-4 max-h-[80vh] overflow-y-auto rounded-xl border border-border-strong bg-bg-secondary p-4 shadow-xl"
          >
            <p className="px-4 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-text-muted">Produtos</p>
            <ProductsList onSelect={() => setMobileOpen(false)} />
            <div className="my-3 border-t border-border" />
            {HEADER_LINKS.map((link) => (
              <MenuLink key={link.label} link={link} className="block px-4 py-3 text-base font-semibold text-text-soft" />
            ))}
            <div className="mt-4 pt-4 border-t border-border">
              <Button variant="primary" className="w-full" onClick={() => { setMobileOpen(false); openAccessHub() }}>
                Entrar
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
