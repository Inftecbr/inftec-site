import PortalDataGrid from '../../components/portal/data/PortalDataGrid'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import { useCatalogReference } from '../../portal/query/hooks'

/** Só leitura: módulo e tipo de cota nascem no código do core, junto com a funcionalidade. */
export default function PortalModulesPage() {
  const { modules, quotaTypes } = useCatalogReference()
  const moduleName = (key?: string | null) => modules.data?.find((m) => m.key === key)?.name ?? key ?? '—'

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Módulos"
        description="O que uma oferta pode liberar. Módulo novo nasce no código do core, junto com a funcionalidade; aqui é só consulta."
      />

      {modules.isError ? (
        <PortalErrorState message={errorMessage(modules.error)} onRetry={() => void modules.refetch()} />
      ) : (
        <PortalDataCard title="Módulos do SaleFast">
          <PortalDataGrid
            loading={modules.isLoading}
            rows={modules.data ?? []}
            rowKey={(m) => m.key ?? ''}
            emptyTitle="Nenhum módulo"
            emptyMessage="O core não informou módulos."
            columns={[
              { id: 'name', header: 'Módulo', render: (m) => <span className="text-text-primary font-medium">{m.name}</span> },
              { id: 'key', header: 'Chave', render: (m) => <span className="font-mono text-xs">{m.key}</span> },
              { id: 'desc', header: 'Descrição', render: (m) => <span className="text-xs">{m.description || '—'}</span> },
            ]}
          />
        </PortalDataCard>
      )}

      {quotaTypes.isError ? (
        <PortalErrorState message={errorMessage(quotaTypes.error)} onRetry={() => void quotaTypes.refetch()} />
      ) : (
        <PortalDataCard title="Cotas controladas pelo core">
          <PortalDataGrid
            loading={quotaTypes.isLoading}
            rows={quotaTypes.data ?? []}
            rowKey={(q) => q.key ?? ''}
            emptyTitle="Nenhuma cota"
            emptyMessage="O core não informou tipos de cota."
            columns={[
              { id: 'name', header: 'Cota', render: (q) => <span className="text-text-primary font-medium">{q.name}</span> },
              { id: 'unit', header: 'Unidade', render: (q) => q.unit || '—' },
              { id: 'period', header: 'Período', render: (q) => (q.period === 'monthly' ? 'Mensal' : q.period || '—') },
              { id: 'module', header: 'Exige o módulo', render: (q) => (q.requiredModuleKey ? moduleName(q.requiredModuleKey) : '—') },
            ]}
          />
        </PortalDataCard>
      )}
    </div>
  )
}
