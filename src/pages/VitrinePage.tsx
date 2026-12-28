import { Link, useLocation, useNavigate } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import ModelChooser from '../features/vitrine/ModelChooser'
import VitrineSignupButton from '../features/vitrine/VitrineSignupButton'
import { formatCount, formatPrice, useVitrineOffer, type VitrineOfferState } from '../features/vitrine/vitrineOffer'
import { BUSINESS_PARAM, MODEL_PARAM, readChoice, type VitrineChoice } from '../features/vitrine/vitrineModels'
import { ConversationExample, ProductCard } from '../features/products/ProductCard'
import { PRODUCT } from '../lib/constants'

const questions = (trialDays: number | null) => [
  { title: 'Preciso contratar o SaleFast?', text: 'Não. A Vitrine é um produto completo e você paga só por ela.' },
  {
    title: 'E se eu passar do limite de produtos?',
    text: 'Nada é cobrado sozinho. O site continua no ar e você escolhe se quer mudar de tamanho para colocar mais.',
  },
  {
    title: 'E quando as buscas com IA do mês acabam?',
    text: 'A busca continua funcionando, só que sem IA, até o mês seguinte.',
  },
  trialDays
    ? {
        title: 'Quando começo a pagar?',
        text: `Só depois dos ${trialDays} dias grátis. Se cancelar antes, não paga nada.`,
      }
    : { title: 'Posso mudar de tamanho depois?', text: 'Pode. Você escolhe pelo que tem hoje e muda quando precisar.' },
]

function Prices({ state, choice }: { state: VitrineOfferState; choice: VitrineChoice }) {
  if (state.status === 'loading')
    return (
      <p role="status" className="text-text-soft">
        Carregando os preços...
      </p>
    )
  if (state.status === 'unavailable')
    return (
      <div className="flex max-w-xl flex-col items-center gap-5 rounded-2xl border border-line bg-bg-secondary p-8 text-center">
        <p className="text-lg leading-relaxed text-text-soft">
          A contratação pelo site abre no lançamento, e os preços vão aparecer aqui. Você já pode escolher o modelo e, se quiser, falar com a gente.
        </p>
        <VitrineSignupButton offer={state} />
      </div>
    )
  const { sizes, trialDays } = state.offer
  return (
    <div className="grid w-full gap-6 md:grid-cols-3">
      {sizes.map((size) => (
        <article
          key={size.activeProducts}
          className="flex flex-col items-center gap-3.5 rounded-2xl border border-line bg-bg-secondary px-6 py-8 text-center"
        >
          <h3 className="text-xl font-semibold text-text-primary">Até {formatCount(size.activeProducts)} produtos</h3>
          <p className="text-[2.125rem] font-bold tracking-tight text-text-primary">
            {formatPrice(size.amount)}
            <span className="text-base font-medium tracking-normal">/mês</span>
          </p>
          <p className="text-text-soft">{formatCount(size.monthlyAiSearches)} buscas com IA por mês</p>
          {trialDays > 0 && <p className="text-text-soft">{trialDays} dias grátis</p>}
          <div className="mt-auto pt-2">
            <VitrineSignupButton offer={state} size={size} choice={choice} label="Começar" />
          </div>
        </article>
      ))}
    </div>
  )
}

export default function VitrinePage() {
  const offer = useVitrineOffer()
  const trialDays = offer.status === 'ready' ? offer.offer.trialDays : null
  const navigate = useNavigate()
  const { search, hash } = useLocation()
  const choice = readChoice(new URLSearchParams(search))
  const example = choice.model ?? choice.business.modelos[0]
  const choose = (segment: string, model?: string, section = hash) => {
    const params = new URLSearchParams({ [BUSINESS_PARAM]: segment, ...(model ? { [MODEL_PARAM]: model } : {}) })
    navigate({ search: `?${params}`, hash: section }, { replace: true })
  }

  return (
    <>
      <PageMeta
        title="Vitrine: o site da sua empresa com os seus produtos | Inftec"
        description="Fotos, busca, filtros e contato pelo WhatsApp. Você cadastra os produtos, escolhe o visual e coloca o site no ar, sem programador."
        path="/vitrine"
      />
      <Band>
        <Heading
          main
          eyebrow="Vitrine"
          title="O site da sua empresa, com os seus produtos"
          lead="Fotos, busca, filtros e contato pelo WhatsApp. Você cadastra, escolhe o visual e coloca no ar, sem programador."
        />
        <Actions>
          <Button variant="primaryLarge" href="#exemplos">
            Escolher o meu modelo
          </Button>
          <Button variant="secondaryLarge" href="#precos">
            Ver os preços
          </Button>
        </Actions>
      </Band>

      <Band alt id="exemplos">
        <Heading
          title="Escolha o seu negócio e o seu modelo"
          lead="São três modelos para cada tipo de negócio. Abra um deles e navegue como um cliente: veja os produtos, use a busca e os filtros."
        />
        <ModelChooser
          choice={choice}
          onBusiness={({ segment }) => choose(segment)}
          onModel={({ modelo }) => {
            choose(choice.business.segment, modelo, '#precos')
            document.getElementById('precos')?.scrollIntoView({ behavior: 'smooth' })
          }}
        />
        <p className="text-center text-sm text-text-soft">
          Lojas de exemplo. O estilo e as cores podem ser trocados depois, quando você quiser. Não achou o seu negócio?{' '}
          <Link className="underline hover:text-text-primary" to="/contato">
            Fale com a Inftec
          </Link>
          .
        </p>
      </Band>

      <Band>
        <Heading title="No ar em três passos" />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="1. Escolha o modelo">O site já nasce com ele. Depois você põe o seu logo e muda as cores, se quiser.</TextCard>
          <TextCard title="2. Cadastre os produtos">Coloque preço, detalhes e fotos. Para publicar, basta um produto com foto.</TextCard>
          <TextCard title="3. Publique">
            O site entra no ar em minutos. Se você tem domínio próprio, pode usar o seu.
          </TextCard>
        </div>
      </Band>

      <Band alt id="precos">
        <Heading
          title="O preço depende de quantos produtos você tem"
          lead="Todos os tamanhos incluem até 20 mil visitas por mês. Se passar, o site continua no ar e nada é cobrado sozinho."
        />
        {choice.model ? (
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl border border-accent bg-bg-secondary p-4" role="status">
            <img src={`/exemplos/telas/${choice.model.slug}.webp`} alt="" width={910} height={560} className="aspect-[13/8] w-32 rounded-lg object-cover" />
            <p className="text-center text-text-primary">
              Modelo escolhido: <strong>{choice.model.estilo}</strong>, para {choice.business.nome.toLowerCase()}
            </p>
            <a href="#exemplos" className="inline-flex min-h-11 items-center px-2 font-semibold text-data underline">
              Trocar
            </a>
          </div>
        ) : null}
        <Prices state={offer} choice={choice} />
      </Band>

      <Band>
        <Heading
          title="Por onde você quer começar?"
          lead="O site é o mesmo. O que muda é quem responde quando o cliente chama."
        />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <ProductCard
            name="Só a Vitrine"
            text="O cliente chama pelo site e você responde no WhatsApp da sua empresa. Você paga só a Vitrine."
            media={
              <img
                src={`/exemplos/telas/${example.slug}.webp`}
                alt={`Site de exemplo ${example.empresa}`}
                width={910}
                height={560}
                loading="lazy"
                className="aspect-[13/8] w-full object-cover"
              />
            }
            action={
              <Button variant="primaryLarge" href={choice.model ? '#precos' : '#exemplos'}>
                {choice.model ? 'Continuar com o meu modelo' : 'Escolher o meu modelo'}
              </Button>
            }
          />
          <ProductCard
            name="Vitrine com SaleFast"
            text="A IA responde na hora e a sua equipe acompanha. Você paga o plano do SaleFast mais a Vitrine."
            media={<ConversationExample />}
            action={
              <Button variant="primaryLarge" href={PRODUCT.siteUrl} external>
                Conhecer o SaleFast
              </Button>
            }
          />
        </div>
        <p className="text-balance text-center text-text-soft">
          Pode começar só com a Vitrine e contratar o SaleFast depois. O site e os produtos continuam os mesmos.
        </p>
      </Band>

      <Band alt>
        <Heading title="Antes de começar" />
        <div className="grid w-full gap-6 md:grid-cols-2">
          {questions(trialDays).map(({ title, text }) => (
            <TextCard key={title} title={title}>
              {text}
            </TextCard>
          ))}
        </div>
        <VitrineSignupButton offer={offer} choice={choice} />
      </Band>
    </>
  )
}
