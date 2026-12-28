import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Band, Heading, TextCard } from '../components/ui/Marketing'
import { PRODUCT, VITRINE } from '../lib/constants'

export default function ProdutosPage() {
  return (
    <>
      <PageMeta
        title="Produtos da Inftec: Vitrine e SaleFast"
        description="A Vitrine é o site da sua empresa com os seus produtos. O SaleFast é o atendimento com IA. Cada um funciona sozinho e os dois se completam."
        path="/produtos"
      />
      <Band>
        <Heading main title="Os produtos da Inftec" lead="Cada produto funciona sozinho. Juntos, eles se completam." />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <div className="flex flex-col items-center gap-6">
            <TextCard title={VITRINE.name}>
              {VITRINE.tagline} {VITRINE.summary}
            </TextCard>
            <Button variant="primaryLarge" href={VITRINE.path}>
              Ver a Vitrine
            </Button>
          </div>
          <div className="flex flex-col items-center gap-6">
            <TextCard title={PRODUCT.name}>
              {PRODUCT.tagline} {PRODUCT.summary}
            </TextCard>
            <Button variant="primaryLarge" href={PRODUCT.siteUrl} external>
              Ver o SaleFast
            </Button>
          </div>
        </div>
      </Band>
    </>
  )
}
