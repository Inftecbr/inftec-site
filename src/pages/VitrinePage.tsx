import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import carros from '../assets/images/vitrine/carros.jpg'
import clinica from '../assets/images/vitrine/clinica.jpg'
import dentista from '../assets/images/vitrine/dentista.jpg'
import imoveis from '../assets/images/vitrine/imoveis.jpg'
import motos from '../assets/images/vitrine/motos.jpg'
import software from '../assets/images/vitrine/software.jpg'
import VitrineSignupButton from '../features/vitrine/VitrineSignupButton'
import { formatCount, formatPrice, useVitrineOffer, type VitrineOfferState } from '../features/vitrine/vitrineOffer'
import { PRODUCT } from '../lib/constants'

const examples = [
  { name: 'Imobiliária', slug: 'imobiliaria', image: imoveis },
  { name: 'Loja de carros', slug: 'carros', image: carros },
  { name: 'Loja de motos', slug: 'motos', image: motos },
  { name: 'Dentista', slug: 'dentista', image: dentista },
  { name: 'Clínica', slug: 'clinica', image: clinica },
  { name: 'Software', slug: 'software', image: software },
]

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

function Prices({ state }: { state: VitrineOfferState }) {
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
          Os preços não estão disponíveis nesta página agora. Conte quantos produtos você tem e a gente passa o valor.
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
            <VitrineSignupButton offer={state} size={size} label="Começar" />
          </div>
        </article>
      ))}
    </div>
  )
}

export default function VitrinePage() {
  const offer = useVitrineOffer()
  const trialDays = offer.status === 'ready' ? offer.offer.trialDays : null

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
          <VitrineSignupButton offer={offer} />
          <Button variant="secondaryLarge" href="#precos">
            Ver os preços
          </Button>
        </Actions>
      </Band>

      <Band alt id="exemplos">
        <Heading
          title="Um visual para cada tipo de negócio"
          lead="Abra cada exemplo e navegue como um cliente navegaria: veja os produtos, use a busca e os filtros."
        />
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {examples.map(({ name, slug, image }) => (
            <a
              key={name}
              href={`/exemplos/${slug}/index.html`}
              aria-label={`Abrir o site de exemplo: ${name}`}
              className="group overflow-hidden rounded-2xl border border-line bg-bg-secondary transition-colors hover:border-accent"
            >
              <img src={image} alt="" width={910} height={560} loading="lazy" className="aspect-[13/8] w-full object-cover" />
              <span className="flex flex-col items-center gap-3 p-5 font-semibold text-text-primary">
                {name}
                <span className="inline-flex min-h-11 items-center rounded-lg border border-line px-5 text-base transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  Abrir o site
                </span>
              </span>
            </a>
          ))}
        </div>
        <p className="text-sm text-text-soft">Lojas de exemplo.</p>
      </Band>

      <Band>
        <Heading title="No ar em três passos" />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="1. Cadastre">Coloque os produtos com fotos, preço e detalhes.</TextCard>
          <TextCard title="2. Escolha o visual">Estilo, cores e a sua marca, com tudo na tela antes de publicar.</TextCard>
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
        <Prices state={offer} />
      </Band>

      <Band>
        <Heading
          title="Quando quiser, ligue ao SaleFast"
          lead="A Vitrine funciona sozinha. Se um dia você contratar o SaleFast, os produtos e o site continuam os mesmos, e quem chama pelo site passa a ser atendido pela IA."
        />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="Só a Vitrine">O botão do site abre o WhatsApp da sua empresa e você responde.</TextCard>
          <TextCard title="Vitrine com SaleFast">
            A conversa entra no SaleFast. A IA responde na hora e a sua equipe acompanha.
          </TextCard>
        </div>
        <Button variant="secondaryLarge" href={PRODUCT.siteUrl} external>
          Conhecer o SaleFast
        </Button>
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
        <VitrineSignupButton offer={offer} />
      </Band>
    </>
  )
}
