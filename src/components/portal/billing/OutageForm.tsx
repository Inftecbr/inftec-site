import { useState } from 'react'
import { duration, fromBrasilia } from '../../../portal/format'
import { useTenants } from '../../../portal/query/hooks'
import { PortalField, PortalInput, PortalSelect, PortalTextarea } from '../forms/PortalFormFields'

const MAX_TEXT = 500
const FOUND = 6

/** `tenant` nulo com `onlyOne`: falta escolher o cliente. */
export type OutageDraft = {
  start: string
  end: string
  onlyOne: boolean
  tenant: { id: string; name: string } | null
  description: string
}

export const emptyOutage: OutageDraft = { start: '', end: '', onlyOne: false, tenant: null, description: '' }

function datesError({ start, end }: OutageDraft): string | undefined {
  if (!start || !end) return undefined
  const [from, to] = [Date.parse(fromBrasilia(start)), Date.parse(fromBrasilia(end))]
  if (to <= from) return 'O fim precisa ser depois do começo.'
  return to > Date.now() ? 'A parada precisa já ter terminado.' : undefined
}

/** O que falta ou está errado, ou nada quando dá para registrar. */
export function outageError(draft: OutageDraft): string | undefined {
  if (!draft.start || !draft.end) return 'Informe o começo e o fim.'
  if (draft.onlyOne && !draft.tenant) return 'Escolha o cliente.'
  return datesError(draft) ?? (draft.description.trim() ? undefined : 'Conte o que aconteceu.')
}

export default function OutageForm({ draft, onChange }: { draft: OutageDraft; onChange: (draft: OutageDraft) => void }) {
  const edit = (change: Partial<OutageDraft>) => onChange({ ...draft, ...change })
  const error = datesError(draft)
  const complete = draft.start && draft.end && !error
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <PortalField label="Parou em">
          <PortalInput type="datetime-local" value={draft.start} onChange={(e) => edit({ start: e.target.value })} />
        </PortalField>
        <PortalField label="Voltou em">
          <PortalInput type="datetime-local" value={draft.end} onChange={(e) => edit({ end: e.target.value })} />
        </PortalField>
      </div>
      <p className={`text-xs ${error ? 'text-warning' : 'text-text-muted'}`}>
        {error ??
          (complete
            ? `${duration(Math.round((Date.parse(draft.end) - Date.parse(draft.start)) / 60_000))} fora do ar, hora de Brasília.`
            : 'Use a hora de Brasília.')}
      </p>
      <PortalField label="Quem ficou sem o sistema">
        <PortalSelect
          value={draft.onlyOne ? 'one' : 'all'}
          onChange={(e) => edit({ onlyOne: e.target.value === 'one', tenant: null })}
          options={[
            { value: 'all', label: 'Todos os clientes' },
            { value: 'one', label: 'Só um cliente' },
          ]}
        />
      </PortalField>
      {draft.onlyOne ? <TenantChoice chosen={draft.tenant} onChoose={(tenant) => edit({ tenant })} /> : null}
      <PortalField label="O que aconteceu" hint="Fica só para a equipe. O cliente lê a data e o tempo parado.">
        <PortalTextarea value={draft.description} onChange={(e) => edit({ description: e.target.value })} rows={3} maxLength={MAX_TEXT} />
      </PortalField>
    </div>
  )
}

function TenantChoice({ chosen, onChoose }: { chosen: OutageDraft['tenant']; onChoose: (tenant: OutageDraft['tenant']) => void }) {
  const [search, setSearch] = useState('')
  const found = useTenants({ search: search.trim(), page: 1, pageSize: FOUND })
  const items = found.data?.items ?? []
  return (
    <div className="space-y-2">
      <PortalField label="Nome do cliente">
        <PortalInput
          value={chosen ? chosen.name : search}
          onChange={(e) => {
            setSearch(e.target.value)
            onChoose(null)
          }}
        />
      </PortalField>
      {chosen ? null : (
        <ul className="divide-y divide-border rounded-lg border border-border text-sm">
          {items.map((t) => (
            <li key={t.tenantId}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-text-primary hover:bg-bg-secondary"
                onClick={() => onChoose({ id: t.tenantId, name: t.name ?? 'Cliente sem nome' })}
              >
                {t.name || 'Cliente sem nome'}
              </button>
            </li>
          ))}
          {found.isSuccess && items.length === 0 ? <li className="px-3 py-2 text-text-muted">Nenhum cliente com esse nome.</li> : null}
        </ul>
      )}
    </div>
  )
}
