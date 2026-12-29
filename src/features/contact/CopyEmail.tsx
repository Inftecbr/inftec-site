import { useEffect, useRef, useState } from 'react'

/** Mostra o endereço e copia. Nunca abre o programa de e-mail de quem visita. */
export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const address = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (state !== 'copied') return
    const timer = setTimeout(() => setState('idle'), 3000)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setState('copied')
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current)
      setState('failed')
    }
  }

  return (
    <div className="mt-auto flex w-full flex-col items-center gap-3 pt-2">
      <span ref={address} className="font-semibold text-text-primary [overflow-wrap:anywhere]">
        {email}
      </span>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`Copiar o e-mail ${email}`}
        className="inline-flex min-h-11 w-full max-w-56 items-center justify-center rounded-lg border border-line px-5 py-2.5 font-semibold text-text-primary transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span role="status">{state === 'copied' ? 'E-mail copiado' : state === 'failed' ? 'Selecionado, é só copiar' : 'Copiar e-mail'}</span>
      </button>
    </div>
  )
}
