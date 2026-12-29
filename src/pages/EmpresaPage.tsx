import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import { PRODUCT, VITRINE } from '../lib/constants'
import { CompanyFacts } from '../sections/home/CompanySections'

export default function EmpresaPage() {
  return (
    <>
      <PageMeta
        title="Empresa | Inftec Tecnologia"
        description="A Inftec é uma empresa brasileira de tecnologia que cria, mantém e melhora os próprios produtos: a Vitrine e o SaleFast."
        path="/empresa"
      />
      <Band>
        <Heading
          main
          eyebrow="Empresa"
          title="Tecnologia feita para quem vive do próprio negócio"
          lead="A Inftec é uma empresa brasileira que cria, mantém e melhora os próprios produtos. O nosso trabalho é fazer a tecnologia das grandes empresas caber na rotina da sua."
        />
        <CompanyFacts />
      </Band>

      <Band alt>
        <Heading
          title="Por que a Inftec existe"
          lead="Quem tem um negócio atende, vende, cobra e ainda precisa aparecer na internet. O cliente chama fora de hora, a conversa se perde e a venda vai embora. Criamos produtos para que isso pare de acontecer."
        />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="Missão">
            Dar a cada empresa a condição de ser encontrada, atender bem e vender mais, com tecnologia simples de usar.
          </TextCard>
          <TextCard title="Visão">
            Ser a empresa de tecnologia que o empreendedor brasileiro indica para outro empreendedor.
          </TextCard>
        </div>
      </Band>

      <Band>
        <Heading title="Os nossos compromissos" />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="Clareza">Preço, limite e regra aparecem antes da contratação. Nenhum extra é cobrado sem a sua escolha.</TextCard>
          <TextCard title="Qualidade">O que chega ao cliente é testado antes. Quando algo falha, a gente corrige e conta.</TextCard>
          <TextCard title="Segurança">Os dados de cada empresa ficam separados, com acesso definido por pessoa.</TextCard>
          <TextCard title="Evolução">Os produtos melhoram com o uso real, e a melhoria vale para todos os clientes.</TextCard>
        </div>
      </Band>

      <Band alt>
        <Heading title="Os nossos produtos" lead="Cada produto funciona sozinho. Juntos, eles se completam." />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title={VITRINE.name}>{VITRINE.summary}</TextCard>
          <TextCard title={PRODUCT.name}>{PRODUCT.summary}</TextCard>
        </div>
        <Actions>
          <Button variant="primaryLarge" href="/vitrine">
            Ver a Vitrine
          </Button>
          <Button variant="secondaryLarge" href={PRODUCT.siteUrl} external>
            Ver o SaleFast
          </Button>
        </Actions>
      </Band>

      <Band>
        <Heading title="Vamos conversar?" lead="Conte o que a sua empresa vende. A gente mostra por onde começar." />
        <Button variant="primaryLarge" href="/contato">
          Falar com a Inftec
        </Button>
      </Band>
    </>
  )
}
