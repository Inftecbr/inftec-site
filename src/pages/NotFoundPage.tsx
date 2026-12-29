import PageMeta from '../components/PageMeta'
import Button from '../components/ui/Button'
import Container from '../components/ui/Container'

/** Endereço que não existe no site: diz isso e oferece caminhos, em vez de uma tela vazia. */
export default function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="Página não encontrada | INFTEC"
        description="O endereço digitado não existe no site da INFTEC."
      />
      <Container className="py-24 sm:py-32">
        <div className="mx-auto max-w-xl text-center" data-testid="not-found-page">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-data">Erro 404</p>
          <h1 className="mt-4 text-3xl font-semibold text-text-primary sm:text-4xl">
            Esta página não existe
          </h1>
          <p className="mt-4 text-text-secondary">
            O endereço pode ter sido digitado errado ou a página mudou de lugar.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/">Ir para o início</Button>
            <Button variant="secondary" href="/contato">
              Falar com a INFTEC
            </Button>
          </div>
        </div>
      </Container>
    </>
  )
}
