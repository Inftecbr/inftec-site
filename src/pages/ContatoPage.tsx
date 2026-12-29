import type { ReactNode } from 'react'
import PageMeta from '../components/PageMeta'
import Container, { Section } from '../components/ui/Container'
import Button from '../components/ui/Button'
import { Band, Heading } from '../components/ui/Marketing'
import CopyEmail from '../features/contact/CopyEmail'
import FirstContactForm from '../features/contact/FirstContactForm'
import { WHATSAPP, whatsAppUrl } from '../features/contact/firstContact'
import { COMPANY, PRODUCT, PORTAL_LABELS } from '../lib/constants'

function ChannelCard({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <article className="flex flex-col items-center gap-2.5 rounded-2xl border border-line bg-bg-secondary px-4 py-6 text-center">
      <h3 className="text-xl font-semibold text-text-primary">{title}</h3>
      {text && <p className="text-balance leading-relaxed text-text-soft">{text}</p>}
      {children}
    </article>
  )
}

export default function ContatoPage() {
  return (
    <>
      <PageMeta
        title="Contato — INFTEC Tecnologia"
        description="Fale com a Inftec sobre a Vitrine, o SaleFast, parcerias, privacidade e segurança."
        path="/contato"
      />
      <Band>
        <Heading
          main
          title="Vamos conversar sobre a sua empresa?"
          lead="Responda três perguntas rápidas. A gente já começa a conversa sabendo quem você é e o que você procura."
        />
        <FirstContactForm />
        <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
          <ChannelCard title="Prefere chamar direto?">
            <div className="mt-auto flex w-full flex-col items-center gap-3 pt-2">
              <span className="font-semibold text-text-primary">WhatsApp {WHATSAPP.display}</span>
              <a
                href={whatsAppUrl('Olá! Vim pelo site da Inftec e quero conversar sobre a minha empresa.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full max-w-56 items-center justify-center rounded-lg border border-line px-5 py-2.5 font-semibold text-text-primary transition-colors hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Abrir o WhatsApp
              </a>
            </div>
          </ChannelCard>
          <ChannelCard title="Prefere e-mail?">
            <CopyEmail email={COMPANY.email} />
          </ChannelCard>
        </div>
      </Band>

      <Band alt>
        <Heading title="Outros assuntos" lead={`${COMPANY.legalName} · CNPJ ${COMPANY.cnpj} · ${COMPANY.city}`} />
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ChannelCard title="Jurídico" text="Contratos, termos e questões legais.">
            <CopyEmail email={COMPANY.legalEmail} />
          </ChannelCard>
          <ChannelCard title="Privacidade e LGPD" text="Os seus dados pessoais e os seus direitos.">
            <CopyEmail email={COMPANY.privacyEmail} />
          </ChannelCard>
          <ChannelCard title="Segurança" text="Falhas e incidentes de segurança.">
            <CopyEmail email={COMPANY.securityEmail} />
          </ChannelCard>
          <ChannelCard title="Suporte" text="Ajuda para quem já é cliente.">
            <CopyEmail email={COMPANY.supportEmail} />
          </ChannelCard>
        </div>
      </Band>

      <Section>
        <Container>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-bg-primary p-6 md:p-8">
              <h3 className="font-semibold text-text-primary">{PORTAL_LABELS.inftecPortal}</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Ambiente administrativo da empresa — distinto do login de clientes de produtos.
              </p>
              <div className="mt-4">
                <Button variant="secondary" href={COMPANY.portalUrl} external>
                  Acessar portal
                </Button>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-bg-primary p-6 md:p-8">
              <h3 className="font-semibold text-text-primary">Operação do produto {PRODUCT.name}</h3>
              <p className="mt-2 text-sm text-text-secondary">
                Aplicação autenticada para clientes — domínio e políticas do produto.
              </p>
              <div className="mt-4">
                <Button variant="ghost" href={PRODUCT.appUrl} external>
                  {PORTAL_LABELS.salefastApp} ↗
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
