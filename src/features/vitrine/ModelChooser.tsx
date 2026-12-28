import { STYLE_TEXT, BUSINESSES, type VitrineBusiness, type VitrineChoice, type VitrineModel } from './vitrineModels'

type Props = { choice: VitrineChoice; onBusiness: (business: VitrineBusiness) => void; onModel: (model: VitrineModel) => void }

const action = 'inline-flex min-h-12 items-center justify-center rounded-lg border px-4 text-base font-semibold transition-colors'

/** Primeiro o tipo de negócio, depois um dos três modelos, com sites de verdade para abrir. */
export default function ModelChooser({ choice, onBusiness, onModel }: Props) {
  return (
    <>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Tipo de negócio">
        {BUSINESSES.map((business) => {
          const chosen = business.segment === choice.business.segment
          return (
            <button
              key={business.segment}
              type="button"
              aria-pressed={chosen}
              onClick={() => onBusiness(business)}
              className={`${action} ${chosen ? 'border-accent bg-accent text-white' : 'border-line text-text-primary hover:border-accent/60'}`}
            >
              {business.nome}
            </button>
          )
        })}
      </div>
      <ul className="grid w-full gap-6 lg:grid-cols-3" aria-label={`Modelos para ${choice.business.nome}`}>
        {choice.business.modelos.map((model) => {
          const chosen = model.modelo === choice.model?.modelo
          return (
            <li
              key={model.slug}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-bg-secondary text-center ${chosen ? 'border-accent ring-2 ring-accent' : 'border-line'}`}
            >
              <img
                src={`/exemplos/telas/${model.slug}.webp`}
                alt={`Site de exemplo ${model.empresa}, no modelo ${model.estilo}`}
                width={910}
                height={560}
                loading="lazy"
                className="aspect-[13/8] w-full object-cover"
              />
              <div className="flex flex-1 flex-col items-center gap-2 p-5">
                <h3 className="text-xl font-semibold text-text-primary">{model.estilo}</h3>
                <p className="text-balance leading-relaxed text-text-soft">{STYLE_TEXT[model.estilo]}</p>
                <div className="mt-auto grid w-full gap-3 pt-4 sm:grid-cols-2">
                  <a
                    href={`/exemplos/${model.slug}/index.html`}
                    aria-label={`Ver o site ${model.empresa}, modelo ${model.estilo}`}
                    className={`${action} border-line text-text-primary hover:border-accent/60`}
                  >
                    Ver o site
                  </a>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    aria-label={chosen ? `Modelo ${model.estilo} escolhido` : `Quero o modelo ${model.estilo}`}
                    onClick={() => onModel(model)}
                    className={`${action} border-accent bg-accent text-white hover:bg-accent-hover`}
                  >
                    {chosen ? 'Escolhido' : 'Quero este'}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
