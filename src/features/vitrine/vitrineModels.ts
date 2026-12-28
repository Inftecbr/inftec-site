import businesses from './modelos.json'

/** Um modelo é um estilo com uma paleta. `slug` é a loja de exemplo que mostra esse modelo. */
export type VitrineModel = { slug: string; modelo: string; estilo: string; empresa: string }
export type VitrineBusiness = { segment: string; nome: string; modelos: VitrineModel[] }

/** Os tipos de negócio e os três modelos de cada um. A lista sai de scripts/exemplos/lojas.mjs. */
export const BUSINESSES: VitrineBusiness[] = businesses

export const STYLE_TEXT: Record<string, string> = {
  Galeria: 'Fundo branco, foto grande e a busca em destaque.',
  Showroom: 'Página escura, foto de ponta a ponta e preço em cor forte.',
  Revista: 'Fundo de cor suave, letra de revista e fotos altas.',
}

export const BUSINESS_PARAM = 'negocio'
export const MODEL_PARAM = 'modelo'

export type VitrineChoice = { business: VitrineBusiness; model: VitrineModel | null }

/** A escolha mora no endereço da página: atualizar, voltar ou mandar o link não perde nada. */
export function readChoice(params: URLSearchParams): VitrineChoice {
  const business = BUSINESSES.find(({ segment }) => segment === params.get(BUSINESS_PARAM)) ?? BUSINESSES[0]
  return { business, model: business.modelos.find(({ modelo }) => modelo === params.get(MODEL_PARAM)) ?? null }
}
