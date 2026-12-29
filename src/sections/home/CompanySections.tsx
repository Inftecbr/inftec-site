import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { Band, Heading, TextCard } from '../../components/ui/Marketing'
import { BUSINESS_PARAM, BUSINESSES } from '../../features/vitrine/vitrineModels'
import { COMPANY } from '../../lib/constants'

/** A foto que representa cada tipo de negócio, entre as das lojas de exemplo. */
const BUSINESS_PHOTOS: Record<string, string> = {
  real_estate: 'casa-patio',
  automobile_sales: 'sedan-prata',
  motorcycle_sales: 'moto-custom',
  dental_clinic: 'consultorio',
  clinic: 'recepcao',
  physiotherapy_clinic: 'fisio-sala',
  saas: 'sistema-mesa',
}

function BusinessTile({ to, name, photo }: { to: string; name: string; photo: string }) {
  return (
    <Link to={to} className="group overflow-hidden rounded-2xl border border-line bg-bg-secondary transition-colors hover:border-accent">
      <img
        src={`/exemplos/fotos/${photo}-card.webp`}
        alt=""
        width={720}
        height={480}
        loading="lazy"
        className="aspect-[3/2] w-full object-cover"
      />
      <span className="flex min-h-14 items-center justify-center px-2 py-3 text-center font-semibold text-text-primary">{name}</span>
    </Link>
  )
}

export function BusinessSection() {
  return (
    <Band alt id="negocios">
      <Heading
        title="Feito para o seu tipo de negócio"
        lead="Cada negócio vende de um jeito. Por isso os produtos já vêm com os modelos, os filtros e as perguntas do seu."
      />
      <div className="grid w-full grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {BUSINESSES.map(({ segment, nome }) => (
          <BusinessTile key={segment} name={nome} photo={BUSINESS_PHOTOS[segment]} to={`/vitrine?${BUSINESS_PARAM}=${segment}#exemplos`} />
        ))}
        <BusinessTile name="Outro negócio" photo="caixa-balcao" to="/contato" />
      </div>
    </Band>
  )
}

const icons = {
  chat: 'M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z',
  camera: 'M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Zm8 7.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z',
  bolt: 'M13 3 5 13.5h6L10 21l8-10.5h-6Z',
  calendar: 'M5 6h14v14H5Zm0 4.5h14M8.5 3.5V8m7-4.5V8',
  mail: 'M4 6h16v12H4Zm0 1 8 6 8-6',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c5 5.5 5 12.5 0 18-5-5.5-5-12.5 0-18Z',
}

const connections: { name: string; text: string; icon: keyof typeof icons }[] = [
  { name: 'WhatsApp', text: 'Atendimento com o número da sua empresa', icon: 'chat' },
  { name: 'Instagram', text: 'Mensagens respondidas no mesmo lugar', icon: 'camera' },
  { name: 'Messenger', text: 'As conversas da sua página do Facebook', icon: 'bolt' },
  { name: 'Google Agenda', text: 'Visitas na agenda de quem atende', icon: 'calendar' },
  { name: 'Outlook', text: 'A agenda da equipe, também na Microsoft', icon: 'mail' },
  { name: 'Domínio próprio', text: 'A Vitrine no endereço da sua empresa', icon: 'globe' },
]

export function ConnectionsSection() {
  return (
    <Band id="integracoes">
      <Heading
        title="Funciona com o que a sua empresa já usa"
        lead="Você não troca de número nem de agenda. Os produtos se ligam aos canais em que o seu cliente já fala com você."
      />
      <ul className="grid w-full grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3">
        {connections.map(({ name, text, icon }) => (
          <li key={name} className="flex flex-col items-center gap-2.5 rounded-2xl border border-line bg-bg-secondary px-4 py-6 text-center">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" className="text-data">
              <path d={icons[icon]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h3 className="text-lg font-semibold text-text-primary">{name}</h3>
            <p className="text-balance leading-relaxed text-text-soft">{text}</p>
          </li>
        ))}
      </ul>
    </Band>
  )
}

export function SecuritySection() {
  return (
    <Band alt id="seguranca">
      <Heading
        title="A confiança do seu cliente fica protegida"
        lead="Ele entrega o nome, o telefone e a história dele para a sua empresa. A gente cuida disso com a mesma seriedade que você."
      />
      <div className="grid w-full gap-6 md:grid-cols-2">
        <TextCard title="Cada empresa no seu espaço">Os dados de uma empresa ficam separados dos dados das outras.</TextCard>
        <TextCard title="Cada pessoa com o seu acesso">Você define o que cada um da equipe pode ver e fazer.</TextCard>
        <TextCard title="A IA dentro dos seus limites">Você decide o que ela pode contar e o que só a sua equipe responde.</TextCard>
        <TextCard title="Respeito à LGPD">Política clara, canal de privacidade e um caminho simples para pedir a exclusão de dados.</TextCard>
      </div>
      <Button variant="secondaryLarge" href="/seguranca">
        Ver como cuidamos da segurança
      </Button>
    </Band>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 bg-bg-secondary px-4 py-5 text-center">
      <dt className="text-sm text-text-soft">{label}</dt>
      <dd className="font-semibold text-text-primary">{children}</dd>
    </div>
  )
}

/** Os dados públicos da empresa, para o cliente saber com quem está contratando. */
export function CompanyFacts() {
  return (
    <dl className="grid w-full gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      <Fact label="Razão social">{COMPANY.name}</Fact>
      <Fact label="CNPJ">{COMPANY.cnpj}</Fact>
      <Fact label="Sede">{COMPANY.city}</Fact>
      <Fact label="E-mail">{COMPANY.email}</Fact>
    </dl>
  )
}

export function CompanySection() {
  return (
    <Band id="empresa">
      <Heading
        title="Quem está por trás dos produtos"
        lead="A Inftec é uma empresa brasileira de tecnologia. Criamos, mantemos e melhoramos os nossos próprios produtos, para a sua empresa crescer com quem ela conhece."
      />
      <div className="grid w-full gap-6 md:grid-cols-3">
        <TextCard title="Produto próprio">Quem desenvolve é quem atende você. Não revendemos o sistema de outra empresa.</TextCard>
        <TextCard title="Sempre em evolução">Cada melhoria chega para todos os clientes, sem projeto à parte.</TextCard>
        <TextCard title="Conta sem surpresa">Valores e limites aparecem antes. Nenhum extra é cobrado sem a sua escolha.</TextCard>
      </div>
      <CompanyFacts />
      <Button variant="secondaryLarge" href="/empresa">
        Conhecer a Inftec
      </Button>
    </Band>
  )
}
