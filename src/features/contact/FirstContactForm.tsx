import { useState, type MouseEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BUSINESS_OPTIONS, firstContactEmailUrl, firstContactMessage, readSubject, SUBJECTS, whatsAppUrl, type FirstContact } from './firstContact'

const control =
  'min-h-12 w-full rounded-lg border border-line bg-bg-deep px-4 py-3 text-base text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[invalid=true]:border-warning'
const label = 'text-center font-semibold text-text-primary'

type Errors = Partial<Record<'name' | 'business', string>>

/** Três perguntas curtas que viram uma mensagem pronta, no WhatsApp ou no e-mail. Nada é gravado nem enviado pelo site. */
export default function FirstContactForm() {
  const [params] = useSearchParams()
  const [draft, setDraft] = useState<FirstContact>(() => ({ name: '', business: '', subject: readSubject(params), note: '' }))
  const [errors, setErrors] = useState<Errors>({})

  const change = (values: Partial<FirstContact>) => {
    setDraft((current) => ({ ...current, ...values }))
    setErrors((current) => ({
      name: 'name' in values ? undefined : current.name,
      business: 'business' in values ? undefined : current.business,
    }))
  }

  const check = (event: MouseEvent) => {
    const found: Errors = {
      name: draft.name.trim() ? undefined : 'Escreva o seu nome.',
      business: draft.business ? undefined : 'Escolha o seu negócio.',
    }
    setErrors(found)
    const first = found.name ? 'contato-nome' : found.business ? 'contato-negocio' : null
    if (!first) return
    event.preventDefault()
    document.getElementById(first)?.focus()
  }

  return (
    <form
      aria-label="Falar com a Inftec"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        document.getElementById('contato-abrir-whatsapp')?.click()
      }}
      className="grid w-full max-w-3xl gap-6 rounded-2xl border border-line bg-bg-secondary p-6 md:grid-cols-2 md:p-8"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="contato-nome" className={label}>
          Como você se chama?
        </label>
        <input
          id="contato-nome"
          autoComplete="name"
          maxLength={80}
          value={draft.name}
          onChange={(event) => change({ name: event.target.value.replace(/\d/g, '') })}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'contato-nome-erro' : undefined}
          className={control}
        />
        {errors.name && (
          <p id="contato-nome-erro" role="alert" className="text-center text-warning">
            {errors.name}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contato-negocio" className={label}>
          Qual é o seu negócio?
        </label>
        <select
          id="contato-negocio"
          value={draft.business}
          onChange={(event) => change({ business: event.target.value })}
          aria-invalid={Boolean(errors.business)}
          aria-describedby={errors.business ? 'contato-negocio-erro' : undefined}
          className={control}
        >
          <option value="">Escolha</option>
          {BUSINESS_OPTIONS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {errors.business && (
          <p id="contato-negocio-erro" role="alert" className="text-center text-warning">
            {errors.business}
          </p>
        )}
      </div>

      <fieldset className="md:col-span-2">
        <legend className={`mb-3 w-full ${label}`}>O que você procura?</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {SUBJECTS.map(({ id, label: text }) => (
            <label
              key={id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-line px-4 py-3 text-text-soft has-[:checked]:border-accent has-[:checked]:text-text-primary has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
            >
              <input
                type="radio"
                name="assunto"
                checked={draft.subject === id}
                onChange={() => change({ subject: id })}
                className="h-4 w-4 shrink-0 accent-accent"
              />
              {text}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2 md:col-span-2">
        <label htmlFor="contato-detalhe" className={label}>
          Quer contar mais? <span className="font-normal text-text-soft">(opcional)</span>
        </label>
        <textarea
          id="contato-detalhe"
          rows={3}
          maxLength={600}
          value={draft.note}
          onChange={(event) => change({ note: event.target.value })}
          className={control}
        />
      </div>

      <div className="grid gap-3 md:col-span-2 md:grid-cols-2 md:gap-x-6">
        <a
          id="contato-abrir-whatsapp"
          href={whatsAppUrl(firstContactMessage(draft))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={check}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-accent bg-accent px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Continuar no WhatsApp
        </a>
        <a href={firstContactEmailUrl(draft)} onClick={check} className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-line px-6 py-3 text-base font-semibold text-text-primary transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Continuar por e-mail
        </a>
        <p className="text-balance text-center text-text-soft md:col-span-2">
          A mensagem já vai pronta. É só tocar em enviar. Se o e-mail não abrir, copie o endereço logo abaixo.
        </p>
      </div>
    </form>
  )
}
