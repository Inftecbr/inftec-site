import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HEADER_PRODUCTS, type HeaderProduct } from '../../config/navigation'

function ProductLink({ product, onSelect }: { product: HeaderProduct; onSelect?: () => void }) {
  const className = 'block rounded-lg px-4 py-3 hover:bg-bg-surface focus-visible:bg-bg-surface'
  const content = (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold text-text-primary">{product.label}</span>
        {product.external && <span className="text-xs text-text-soft">abre outro site</span>}
      </span>
      <span className="mt-1 block text-sm leading-snug text-text-soft">{product.description}</span>
    </>
  )
  return product.external ? (
    <a href={product.href} className={className} target="_blank" rel="noopener noreferrer" onClick={onSelect}>
      {content}
    </a>
  ) : (
    <Link to={product.href} className={className} onClick={onSelect}>
      {content}
    </Link>
  )
}

export function ProductsList({ onSelect }: { onSelect?: () => void }) {
  return (
    <ul className="space-y-1">
      {HEADER_PRODUCTS.map((product) => (
        <li key={product.label}>
          <ProductLink product={product} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}

export default function ProductsMenu() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pointerType = useRef('')
  const active = HEADER_PRODUCTS.some((product) => product.href === pathname)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={menuRef}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setOpen(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setOpen(false)
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="products-menu"
        onPointerDown={(e) => {
          pointerType.current = e.pointerType
        }}
        onClick={(e) => {
          // A mouse already opened the menu on hover; e.detail is 0 when the click comes from the keyboard.
          const byMouse = e.detail > 0 && pointerType.current === 'mouse'
          setOpen((v) => byMouse || !v)
        }}
        className={`inline-flex items-center gap-1.5 py-2.5 text-[15px] font-semibold hover:text-text-primary ${open || active ? 'text-text-primary' : 'text-text-soft'}`}
      >
        Produtos
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>
      {open && (
        <div id="products-menu" className="absolute left-1/2 top-full w-[360px] -translate-x-1/2 pt-3">
          <div className="rounded-xl border border-border-strong bg-bg-secondary p-2 shadow-xl">
            <ProductsList onSelect={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
