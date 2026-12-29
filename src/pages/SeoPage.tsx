import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import { Actions, Band, Heading, TextCard } from '../components/ui/Marketing'
import { COMPANY, SEO } from '../lib/constants'

const message = `Olá! Quero que a minha empresa seja encontrada no Google.

Endereço do site (se já tiver):
Cidade:
O que a empresa vende:
`
const contact = `mailto:${COMPANY.email}?subject=${encodeURIComponent('Quero ser encontrado no Google')}&body=${encodeURIComponent(message)}`

export default function SeoPage() {
  return (
    <>
      <PageMeta
        title="SEO: a sua empresa encontrada no Google | Inftec"
        description="A Inftec cuida dos textos do seu site e do seu perfil no Google para o cliente da sua região encontrar você. Vale para o site que você já tem."
        path={SEO.path}
      />
      <Band>
        <Heading
          main
          eyebrow="Serviço de SEO"
          title="Tem gente procurando agora o que você vende"
          lead="SEO é o trabalho de fazer a sua empresa aparecer nas buscas do Google. A gente cuida disso no site que você já tem, mesmo que ele não tenha sido feito pela Inftec."
        />
        <Actions>
          <Button variant="primaryLarge" href={contact} external>
            Falar com a Inftec
          </Button>
          <Button variant="secondaryLarge" href="#o-que-fazemos">
            Ver o que fazemos
          </Button>
        </Actions>
      </Band>

      <Band alt id="o-que-fazemos">
        <Heading
          title="Do outro lado da busca, tem um cliente"
          lead="Ele digita o que precisa e escolhe entre os que aparecem. O nosso trabalho é colocar a sua empresa nessa conversa."
        />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="As palavras do seu cliente">
            Levantamos o que as pessoas da sua região digitam quando procuram o que você vende.
          </TextCard>
          <TextCard title="Um site que o Google entende">
            Ajustamos títulos e textos das páginas principais e conferimos se o Google consegue ler o site.
          </TextCard>
          <TextCard title="A sua empresa no mapa">
            Criamos ou arrumamos o seu Perfil da Empresa no Google, com horário, fotos e área de atendimento.
          </TextCard>
          <TextCard title="Você acompanha tudo">
            Todo mês, um relatório de uma página: como procuraram, quantos clicaram e o que a gente fez.
          </TextCard>
        </div>
      </Band>

      <Band>
        <Heading title="Como funciona" />
        <div className="grid w-full gap-6 md:grid-cols-3">
          <TextCard title="1. Conferência gratuita">
            Olhamos o seu site e dizemos se dá para trabalhar nele. Se não der, a gente avisa antes de você gastar.
          </TextCard>
          <TextCard title="2. Ajuste inicial">Arrumamos o site e o perfil no Google e registramos o ponto de partida.</TextCard>
          <TextCard title="3. Acompanhamento">Todo mês, melhoramos o que as buscas mostram. É opcional, e você para quando quiser.</TextCard>
        </div>
      </Band>

      <Band alt>
        <Heading title="O que você precisa saber antes" lead="Preferimos contar agora a explicar depois." />
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TextCard title="Ninguém garante o primeiro lugar">
            Quem decide a posição é o Google. A gente se compromete com o trabalho feito e com o relatório.
          </TextCard>
          <TextCard title="Leva tempo">O resultado costuma aparecer entre 4 e 12 meses. Não é efeito de um dia para o outro.</TextCard>
          <TextCard title="O perfil no Google é seu">
            Ele é gratuito e continua no seu nome. Você paga pelo nosso trabalho, não ao Google.
          </TextCard>
          <TextCard title="O que não está incluído">
            Anúncios pagos, redes sociais e reforma do site. Se precisar de algo a mais, o valor é combinado antes.
          </TextCard>
        </div>
      </Band>

      <Band>
        <Heading
          title="Vamos ver como a sua empresa aparece hoje?"
          lead="Mande o endereço do seu site, a sua cidade e o que você vende. A gente responde com o próximo passo."
        />
        <Button variant="primaryLarge" href={contact} external>
          Falar com a Inftec
        </Button>
        <p className="text-center text-text-soft">
          Ou escreva para <strong className="text-text-primary">{COMPANY.email}</strong>
        </p>
      </Band>
    </>
  )
}
