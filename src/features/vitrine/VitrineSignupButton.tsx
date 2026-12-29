import Button from '../../components/ui/Button'
import { contactPath } from '../contact/firstContact'
import type { VitrineChoice } from './vitrineModels'
import { vitrineSignupUrl, type VitrineOfferState, type VitrineSize } from './vitrineOffer'

type Props = { offer: VitrineOfferState; size?: VitrineSize; choice?: VitrineChoice; label?: string }

/** Leva ao cadastro quando ele está no ar; até lá, leva ao contato. */
export default function VitrineSignupButton({ offer, size, choice, label }: Props) {
  const url = vitrineSignupUrl(offer, size, choice)
  if (!url || offer.status !== 'ready')
    return (
      <Button variant="primaryLarge" href={contactPath('vitrine')}>
        Falar com a Inftec
      </Button>
    )
  const { trialDays } = offer.offer
  return (
    <a
      href={url}
      className="inline-flex min-h-12 items-center justify-center rounded-lg border border-accent bg-accent px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-hover"
    >
      {label ?? (trialDays > 0 ? `Testar ${trialDays} dias grátis` : 'Contratar a Vitrine')}
    </a>
  )
}
