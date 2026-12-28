import { useLocation } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import { useVitrineOffer } from '../features/vitrine/vitrineOffer'
import { VITRINE } from '../lib/constants'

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

/** As dúvidas de quem está para contratar. O endereço guarda a escolha, para a volta não perder o modelo. */
export default function VitrineDuvidasPage() {
  const offer = useVitrineOffer()
  const { search } = useLocation()
  return (
    <>
      <PageMeta
        title="Dúvidas sobre a Vitrine | Inftec"
        description="Limite de produtos, buscas com IA, mudança de tamanho e SaleFast: o que saber antes de contratar a Vitrine."
        path={VITRINE.questionsPath}
      />
      <Band>
        <Heading main title="Antes de começar" lead="As dúvidas mais comuns de quem vai colocar o site no ar com a Vitrine." />
        <div className="grid w-full gap-6 md:grid-cols-2">
          {questions(offer.status === 'ready' ? offer.offer.trialDays : null).map(({ title, text }) => (
            <TextCard key={title} title={title}>
              {text}
            </TextCard>
          ))}
        </div>
        <Actions>
          <Button variant="primaryLarge" href={`${VITRINE.path}${search}#precos`}>
            Voltar para a Vitrine
          </Button>
          <Button variant="secondaryLarge" href="/contato">
            Falar com a Inftec
          </Button>
        </Actions>
      </Band>
    </>
  )
}
