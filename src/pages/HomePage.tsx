import type { ReactNode } from 'react'
import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import exampleSite from '../assets/images/vitrine/imoveis.jpg'
import { PRODUCT, VITRINE } from '../lib/constants'

const conversation = [
  { from: 'customer', text: 'Oi! O apartamento do Jardim Europa aceita financiamento?' },
  { from: 'company', text: 'Olá, Marina! Aceita, sim. São 3 quartos. Quer marcar uma visita?' },
  { from: 'customer', text: 'Pode ser amanhã às 10h?' },
] as const

function ConversationExample() {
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

function ProductCard({ name, text, media, action }: { name: string; text: string; media: ReactNode; action: ReactNode }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-bg-secondary">
      {media}
      <div className="flex flex-1 flex-col items-center gap-3.5 p-8 text-center">
        <h3 className="text-[1.75rem] font-bold leading-tight tracking-tight text-text-primary">{name}</h3>
        <p className="text-[17px] leading-relaxed text-text-soft">{text}</p>
        <div className="mt-auto pt-2.5">{action}</div>
      </div>
    </article>
  )
}

export default function HomePage() {
  return (
    <>
      <PageMeta
        title="Inftec: produtos para a sua empresa aparecer, atender e vender"
        description="A Inftec cria a Vitrine, o site da sua empresa com os seus produtos, e o SaleFast, o atendimento com IA. Comece com um e cresça no seu ritmo."
        path="/"
      />
      <Band>
        <Heading
          main
          title={
            <>
              <span className="block">Você cuida do negócio.</span> <span className="block">A gente cuida da tecnologia.</span>
            </>
          }
          lead="A Inftec cria produtos para a sua empresa ser encontrada, atender bem e vender mais. Comece com um e cresça no seu ritmo."
        />
        <Actions>
          <Button variant="primaryLarge" href="/vitrine">
            Conhecer a Vitrine
          </Button>
          <Button variant="secondaryLarge" href={PRODUCT.siteUrl} external>
            Conhecer o SaleFast
          </Button>
        </Actions>
      </Band>

      <Band alt id="produtos">
        <Heading title="Por onde você quer começar?" lead="Cada produto funciona sozinho. Juntos, eles se completam." />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <ProductCard
            name="Vitrine"
            text={VITRINE.summary}
            media={
              <img
                src={exampleSite}
                alt="Site de exemplo de uma imobiliária"
                width={910}
                height={560}
                className="aspect-[13/8] w-full object-cover"
              />
            }
            action={
              <Button variant="primaryLarge" href="/vitrine">
                Ver a Vitrine
              </Button>
            }
          />
          <ProductCard
            name="SaleFast"
            text={PRODUCT.summary}
            media={<ConversationExample />}
            action={
              <Button variant="primaryLarge" href={PRODUCT.siteUrl} external>
                Ver o SaleFast
              </Button>
            }
          />
        </div>
      </Band>

      <Band>
        <Heading title="Um passo de cada vez, sem recomeçar" />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="Apareça">Coloque os seus produtos no ar com a Vitrine.</TextCard>
          <TextCard title="Atenda">Ligue o SaleFast e responda na hora, a qualquer hora.</TextCard>
          <TextCard title="Organize">Acompanhe negócios e visitas com CRM e Agendamento.</TextCard>
        </div>
      </Band>

      <Band alt>
        <Heading title="Quer ajuda para escolher?" lead="Conte o que a sua empresa vende. A gente mostra por onde começar." />
        <Button variant="primaryLarge" href="/contato">
          Falar com a Inftec
        </Button>
      </Band>
    </>
  )
}
