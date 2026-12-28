import type { ReactNode } from 'react'
import Container from './Container'

export function Band({ children, alt = false, id }: { children: ReactNode; alt?: boolean; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-[72px] py-16 md:py-[88px] ${alt ? 'bg-bg-primary' : 'bg-bg-deep'}`}>
      <Container className="flex flex-col items-center gap-10">{children}</Container>
    </section>
  )
}

export function Heading({ title, lead, eyebrow, main = false }: { title: ReactNode; lead?: string; eyebrow?: string; main?: boolean }) {
  const Tag = main ? 'h1' : 'h2'
  return (
    <div className="flex max-w-3xl flex-col items-center gap-4 text-center">
      {eyebrow && <p className="text-sm font-semibold text-data">{eyebrow}</p>}
      <Tag
        className={`text-balance tracking-tight text-text-primary ${
          main ? 'text-[2.125rem] font-bold leading-[1.1] md:text-5xl lg:text-[3.5rem]' : 'text-[1.625rem] font-semibold leading-tight md:text-4xl'
        }`}
      >
        {title}
      </Tag>
      {lead && <p className={`text-pretty leading-relaxed text-text-soft ${main ? 'text-lg md:text-xl' : 'text-lg'}`}>{lead}</p>}
    </div>
  )
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-center gap-4">{children}</div>
}

export function TextCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-2.5 rounded-2xl border border-line bg-bg-secondary p-7 text-center">
      <h3 className="text-xl font-semibold text-text-primary">{title}</h3>
      <p className="text-balance leading-relaxed text-text-soft">{children}</p>
    </article>
  )
}
