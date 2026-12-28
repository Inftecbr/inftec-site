import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import { ConversationExample, ProductCard } from '../features/products/ProductCard'
import { PRODUCT, VITRINE } from '../lib/constants'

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
                src="/exemplos/telas/imobiliaria.webp"
                alt="Site de exemplo de uma imobiliária"
                width={910}
                height={560}
                className="aspect-[13/8] w-full object-cover"
              />
            }
            action={
              <Button variant="primaryLarge" href="/vitrine#exemplos">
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
