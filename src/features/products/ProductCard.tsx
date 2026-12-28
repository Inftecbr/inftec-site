import type { ReactNode } from 'react'

const conversation = [
  { from: 'customer', text: 'Oi! O apartamento do Jardim Europa aceita financiamento?' },
  { from: 'company', text: 'Olá, Marina! Aceita, sim. São 3 quartos. Quer marcar uma visita?' },
  { from: 'customer', text: 'Pode ser amanhã às 10h?' },
] as const

export function ConversationExample() {
  return (
    <div
      role="img"
      aria-label="Exemplo de conversa: o cliente pergunta sobre um apartamento e a IA responde e oferece uma visita."
      className="flex aspect-[13/8] flex-col justify-center gap-2 bg-[#020617] px-5 py-4 sm:gap-3 sm:px-8"
    >
      {conversation.map(({ from, text }) => (
        <p
          key={text}
          className={`max-w-[78%] rounded-xl px-3 py-2 text-[13px] leading-snug text-slate-50 sm:px-4 sm:py-3 sm:text-[15px] ${
            from === 'company' ? 'self-end bg-sky-800' : 'self-start bg-slate-800'
          }`}
        >
          {text}
        </p>
      ))}
    </div>
  )
}

type ProductCardProps = { name: string; tagline?: string; text: string; media: ReactNode; action: ReactNode }

/** Cartão grande de produto, com imagem, para a pessoa escolher por onde começar. */
export function ProductCard({ name, tagline, text, media, action }: ProductCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-bg-secondary">
      {media}
      <div className="flex flex-1 flex-col items-center gap-3.5 p-8 text-center">
        <h3 className="text-[1.75rem] font-bold leading-tight tracking-tight text-text-primary">{name}</h3>
        {tagline && <p className="text-balance text-xl font-semibold leading-snug text-text-primary">{tagline}</p>}
        <p className="text-balance text-[17px] leading-relaxed text-text-soft">{text}</p>
        <div className="mt-auto pt-2.5">{action}</div>
      </div>
    </article>
  )
}
