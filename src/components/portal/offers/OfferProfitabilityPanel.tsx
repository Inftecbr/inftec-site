import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { errorMessage } from '../../../lib/api/apiError'
import type { Profitability, ProfitabilityRequest } from '../../../portal/api/schema'
import { money, number } from '../../../portal/format'
import { customersText, verdictText, type ProfitabilityInput } from '../../../portal/profitability'
import { useProfitability } from '../../../portal/query/hooks'
import { PortalDataCard } from '../ui'

/** Só avisa: publicar continua sendo decisão da equipe. */
export default function OfferProfitabilityPanel({ input }: { input: ProfitabilityInput }) {
  // Texto, porque o objeto é novo a cada desenho da tela e nunca pararia de "mudar".
  const typed = 'request' in input ? JSON.stringify(input.request) : ''
  const settled = useDebouncedValue(typed)
  const request = settled ? (JSON.parse(settled) as ProfitabilityRequest) : null
  const result = useProfitability(request)

  return (
    <PortalDataCard title="Este preço se paga?">
      <div className="p-4 space-y-5" aria-live="polite">
        {'missing' in input ? (
          <p className="text-sm text-text-secondary">{input.missing}</p>
        ) : result.isError ? (
          <p className="text-sm text-warning">{errorMessage(result.error)}</p>
        ) : result.data && request ? (
          <Result result={result.data} request={request} updating={result.isPlaceholderData || typed !== settled} />
        ) : (
          <p className="text-sm text-text-muted">Calculando…</p>
        )}
      </div>
    </PortalDataCard>
  )
}

function Result({ result, request, updating }: { result: Profitability; request: ProfitabilityRequest; updating: boolean }) {
  const { goal, price } = request
  const meetsGoal = result.verdict === 'meets_goal'
  const costNames: Record<string, string> = {
    ai: 'Respostas da IA',
    support: 'Suporte',
    infrastructure: 'Banco e processamento',
    photos: `Fotos (${number(result.photoCount)} imagens, ${number(result.photoGigabytes)} GB)`,
    site: 'Vitrine (visitas e busca com IA)',
    tax: 'Imposto',
    card: 'Asaas no cartão',
  }
  const costs = [...(result.costs ?? [])].sort((a, b) => b.amount - a.amount)

  return (
    <div className={`space-y-5 transition-opacity ${updating ? 'opacity-60' : ''}`}>
      <div>
        <p className={`text-lg font-semibold ${meetsGoal ? 'text-success' : 'text-warning'}`}>{verdictText(result)}</p>
        <p className="mt-1 text-xs text-text-muted">
          A meta é {number(goal.customersPaid)}, com cada cliente usando {number(goal.usagePercent)}% da cota e{' '}
          {result.photosPerProduct} fotos por produto.
        </p>
      </div>

      <dl className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
        <KeyNumber
          value={`${number(result.profitPercent)}%`}
          label={`de lucro. Esperado: ${number(goal.profitPercent)}%`}
          tone={result.profitPercent >= goal.profitPercent ? 'text-success' : 'text-warning'}
        />
        <KeyNumber value={money(result.profit)} label="sobram por cliente no mês" />
        <KeyNumber
          value={result.minimumPrice === null ? 'Não existe' : money(result.minimumPrice)}
          label={result.minimumPrice === null ? 'preço que alcance esse lucro' : 'é o menor preço que atende às metas'}
        />
      </dl>

      <div className="space-y-3">
        {costs.map((cost) => (
          <Bar key={cost.key} label={costNames[cost.key ?? ''] ?? cost.key ?? ''} amount={cost.amount} price={price} />
        ))}
        <Bar label="Lucro" amount={result.profit} price={price} profit />
      </div>

      {result.siteBands?.length ? (
        <div className="space-y-2 border-t border-border pt-4 text-sm">
          <p className="font-medium text-text-primary">
            {request.siteIncluded ? 'Lucro em cada faixa da vitrine' : 'Lucro da vitrine como adicional'}
          </p>
          <ul className="space-y-2">
            {result.siteBands.map((band) => (
              <li key={band.activeProducts} className="flex justify-between gap-3 text-text-secondary">
                <span>
                  {money(band.amount)}, até {number(band.activeProducts)} produtos
                </span>
                <span className={`shrink-0 font-medium ${band.verdict === 'meets_goal' ? 'text-success' : 'text-warning'}`}>
                  {number(band.profitPercent)}%, {money(band.profit)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-text-muted">Com o cliente no limite da faixa: todos os produtos e todas as buscas com IA.</p>
        </div>
      ) : null}

      <ul className="space-y-2 border-t border-border pt-4 text-sm text-text-secondary">
        {request.activeProducts === 0 ? (
          <li>Este plano não tem cota de produtos, então as fotos ficaram fora da conta.</li>
        ) : null}
        <li>
          Se o cliente usar a cota toda: <Strong>{number(result.profitPercentAtFullUse)}% de lucro</Strong>.
        </li>
        {result.profitPercentWithModulesOff !== null ? (
          <li>
            Se desligar todos os módulos ({money(price - request.optionalAmount)}):{' '}
            <Strong>{number(result.profitPercentWithModulesOff)}% de lucro</Strong>.
          </li>
        ) : null}
        <li>
          {result.fixedCostsPerMonth === 0 ? (
            <>
              Informe os custos fixos em <CostsLink /> para saber quantos clientes pagam a empresa.
            </>
          ) : (
            <>
              Para pagar os custos fixos de {money(result.fixedCostsPerMonth)} só com este plano:{' '}
              <Strong>
                {result.customersToPayFixedCosts === null
                  ? 'impossível com este preço'
                  : customersText(result.customersToPayFixedCosts)}
              </Strong>
              . Mude em <CostsLink />.
            </>
          )}
        </li>
      </ul>
    </div>
  )
}

function KeyNumber({ value, label, tone = 'text-text-primary' }: { value: string; label: string; tone?: string }) {
  return (
    <div className="flex flex-col-reverse justify-end rounded-lg bg-bg-secondary p-3">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className={`text-xl font-semibold ${tone}`}>{value}</dd>
    </div>
  )
}

function Bar({ label, amount, price, profit }: { label: string; amount: number; price: number; profit?: boolean }) {
  const width = Math.max(0, Math.min(100, (amount / price) * 100))
  return (
    <div className="text-sm">
      <div className="flex justify-between gap-3">
        <span className="text-text-secondary">{label}</span>
        <span className="shrink-0 font-medium text-text-primary">{money(amount)}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded bg-bg-secondary" aria-hidden="true">
        <div className={`h-full ${profit ? 'bg-success' : 'bg-data/50'}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-text-primary">{children}</strong>
}

function CostsLink() {
  return (
    <Link to="/app/costs" className="text-data underline">
      Custos da operação
    </Link>
  )
}
