import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import { COMPANY } from '../lib/constants'

export default function SegurancaPage() {
  return (
    <>
      <PageMeta
        title="Segurança e privacidade | Inftec Tecnologia"
        description="Como a Inftec cuida dos dados da sua empresa e dos seus clientes: separação por empresa, acesso por pessoa, limites para a IA e LGPD."
        path="/seguranca"
      />
      <Band>
        <Heading
          main
          eyebrow="Segurança"
          title="Os dados da sua empresa, bem cuidados"
          lead="Quem contrata um sistema entrega a ele a relação com os clientes. Aqui está, em linguagem simples, como cuidamos disso."
        />
      </Band>

      <Band alt>
        <Heading title="Como protegemos os dados" />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="Separados por empresa">
            Cada empresa trabalha no próprio espaço. O banco de dados também separa as informações de cada uma.
          </TextCard>
          <TextCard title="Acesso por pessoa">
            Cada pessoa entra com a própria conta e vê só o que o seu perfil permite.
          </TextCard>
          <TextCard title="Conexão protegida">
            Os sites e os sistemas usam conexão segura entre o seu aparelho e os nossos serviços.
          </TextCard>
          <TextCard title="Pagamento em ambiente próprio">
            A cobrança passa por uma empresa de pagamentos, a Asaas, especializada nesse trabalho.
          </TextCard>
        </div>
      </Band>

      <Band>
        <Heading
          title="A inteligência artificial sob o seu controle"
          lead="Você define, em cada informação do produto, até onde a IA do SaleFast pode ir."
        />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="Pode divulgar">A IA conta por conta própria quando apresenta o produto.</TextCard>
          <TextCard title="Só se perguntarem">A IA responde quando o cliente pergunta, e não puxa o assunto.</TextCard>
          <TextCard title="Só a equipe">A informação nem é enviada para a IA. Quem responde é a sua equipe.</TextCard>
        </div>
      </Band>

      <Band alt>
        <Heading title="Privacidade e LGPD" lead="Quem tem dados conosco sabe como eles são usados e com quem falar." />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="Privacidade">Dúvidas e pedidos sobre dados pessoais: {COMPANY.privacyEmail}</TextCard>
          <TextCard title="Segurança">Para avisar sobre uma falha ou um incidente: {COMPANY.securityEmail}</TextCard>
          <TextCard title="Exclusão de dados">Uma página explica, passo a passo, como pedir a remoção.</TextCard>
        </div>
        <Actions>
          <Button variant="secondaryLarge" href="/privacidade">
            Política de privacidade
          </Button>
          <Button variant="secondaryLarge" href="/remocao-de-dados">
            Pedir exclusão de dados
          </Button>
        </Actions>
      </Band>
    </>
  )
}
