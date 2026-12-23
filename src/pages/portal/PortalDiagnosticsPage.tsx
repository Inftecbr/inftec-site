import { useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import EnvDiagnostics from '../../components/portal/EnvDiagnostics'
import { PortalDataCard, PortalErrorState, PortalPageHeader, PortalToolBadge } from '../../components/portal/ui'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import { useConsolePreferences } from '../../features/console-preferences/ConsolePreferencesContext'
import { CONSOLE_PREFS_STORAGE_KEY } from '../../features/console-preferences/consolePreferencesStorage'
import { auth0Env } from '../../lib/auth/authConfig'
import { errorMessage } from '../../lib/api/apiError'
import { getAppEnvironment, getConfiguredApiBaseUrlForDisplay } from '../../lib/env'
import { maskClientId, runtimeEnv } from '../../lib/envConfig'
import { clearPortalErrorLog, getPortalErrorLog } from '../../lib/portal/portalErrorLog'
import { dateTime, healthStatus } from '../../portal/format'
import { useBackofficeHealth } from '../../portal/query/hooks'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'

const CHECK_NAMES: Record<string, string> = {
  // A busca é por trecho do nome: iam_database precisa vir antes de database.
  iam_database: 'Banco de acessos',
  database: 'Banco do produto',
  redis: 'Memória rápida (Redis)',
  organization_schema: 'Estrutura do banco',
  rabbitmq: 'Fila (RabbitMQ)',
  eventbus: 'Fila (RabbitMQ)',
  email: 'E-mail',
}

function checkLabel(name: string | null | undefined): string {
  const key = (name ?? '').toLowerCase()
  const match = Object.keys(CHECK_NAMES).find((k) => key.includes(k))
  return match ? CHECK_NAMES[match] : name || '—'
}

export default function PortalDiagnosticsPage() {
  const health = useBackofficeHealth()
  const env = getAppEnvironment()
  const { isAuthenticated, isLoading: authLoading, user } = useAuth0()
  const { density, advancedTools } = useConsolePreferences()
  const [, setErrorLogTick] = useState(0)
  const errors = getPortalErrorLog()
  const overall = healthStatus(health.data?.status)

  return (
    <div className="portal-section-stack flex flex-col">
      <PortalPageHeader
        title="Diagnóstico técnico"
        description="Saúde da plataforma vista pelo core, mais o estado deste console."
        actions={<PortalToolBadge label="Somente equipe INFTEC" />}
        kicker=""
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Ambiente" value={env === 'local' ? 'Local' : 'Produção'} />
        <Stat label="Core" value={health.data?.apiVersion ?? (health.isLoading ? 'Verificando…' : '—')} />
        <Stat label="IAM" value={health.data?.iamVersion ?? (health.isLoading ? 'Verificando…' : '—')} />
        <Stat
          label="Auth"
          value={authLoading ? 'Verificando…' : isAuthenticated ? 'Sessão ativa' : 'Não autenticado'}
        />
      </div>

      {health.isError ? (
        <PortalErrorState
          title="Não foi possível consultar a saúde do core"
          message={errorMessage(health.error)}
          onRetry={() => void health.refetch()}
        />
      ) : (
        <PortalDataCard title="Saúde da plataforma">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
            <div className="flex items-center gap-3 text-sm">
              {health.isLoading ? (
                <PortalStatusBadge label="Verificando" tone="muted" />
              ) : (
                <PortalStatusBadge label={overall.label} tone={overall.tone} />
              )}
              {health.data ? (
                <span className="text-xs text-text-muted">
                  {health.data.environment} · verificado em {dateTime(health.data.checkedAtUtc)}
                </span>
              ) : null}
            </div>
            <PortalActionButton onClick={() => void health.refetch()} disabled={health.isFetching}>
              Verificar de novo
            </PortalActionButton>
          </div>
          <PortalDataGrid
            loading={health.isLoading}
            rows={[
              ...(health.data?.checks ?? []),
              ...(health.data
                ? [
                    {
                      name: 'meta-oauth',
                      status: health.data.metaOAuthConfigured ? 'ok' : 'degraded',
                      durationMs: 0,
                      description: health.data.metaOAuthConfigured
                        ? 'App Meta da INFTEC configurado (id, segredo e retorno).'
                        : 'Falta configurar o app Meta da INFTEC no core.',
                    },
                  ]
                : []),
            ]}
            rowKey={(c) => c.name ?? ''}
            emptyTitle="Nenhuma verificação registrada"
            emptyMessage="O core não registrou verificações de saúde."
            columns={[
              {
                id: 'name',
                header: 'Dependência',
                render: (c) => (c.name === 'meta-oauth' ? 'Meta (OAuth)' : checkLabel(c.name)),
              },
              {
                id: 'status',
                header: 'Estado',
                render: (c) => {
                  const s = healthStatus(c.status)
                  return <PortalStatusBadge label={s.label} tone={s.tone} />
                },
              },
              { id: 'desc', header: 'Detalhe', render: (c) => <span className="text-xs">{c.description || '—'}</span> },
              {
                id: 'time',
                header: 'Tempo',
                render: (c) => (c.durationMs ? `${Math.round(c.durationMs)} ms` : '—'),
              },
            ]}
          />
        </PortalDataCard>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-bg-secondary/40 p-4">
          <p className="text-xs text-text-muted">API base</p>
          <p className="mt-1 font-mono text-xs break-all">{getConfiguredApiBaseUrlForDisplay()}</p>
          <p className="mt-2 text-xs text-text-muted">Vite mode: {runtimeEnv.mode}</p>
        </div>
        <div className="rounded-xl border border-border bg-bg-secondary/40 p-4">
          <p className="text-xs text-text-muted">Preferências do console</p>
          <dl className="mt-2 text-xs space-y-1">
            <div>
              <span className="text-text-muted">Densidade: </span>
              <span className="font-medium">{density}</span>
            </div>
            <div>
              <span className="text-text-muted">Modo avançado: </span>
              <span className="font-medium">{advancedTools ? 'ativo' : 'desligado'}</span>
            </div>
            <div className="font-mono text-[10px] text-text-muted break-all">{CONSOLE_PREFS_STORAGE_KEY}</div>
          </dl>
        </div>
      </div>

      <PortalDataCard title="Auth0">
        <dl className="p-4 grid gap-3 sm:grid-cols-2 text-sm">
          <Row label="Auth0 domain" value={auth0Env.domain || '—'} />
          <Row label="Client ID" value={maskClientId(auth0Env.clientId)} />
          <Row label="Audience" value={auth0Env.audience || '—'} />
          <Row label="Callback" value={auth0Env.callbackPath} />
          <Row label="Usuário" value={user?.email ?? user?.sub ?? '—'} />
        </dl>
      </PortalDataCard>

      <PortalDataCard title="Erros recentes (sessão)">
        <div className="p-4">
          {errors.length === 0 ? (
            <p className="text-sm text-text-secondary">Nenhum erro registrado nesta sessão do console.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {errors.map((e, i) => (
                <li key={`${e.at}-${i}`} className="rounded-lg border border-border bg-bg-secondary/40 p-2">
                  <span className="font-mono text-text-muted">{e.at}</span>
                  <p className="mt-1 text-text-primary">{e.message}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <PortalActionButton
              onClick={() => {
                clearPortalErrorLog()
                setErrorLogTick((n) => n + 1)
              }}
            >
              Limpar log
            </PortalActionButton>
          </div>
        </div>
      </PortalDataCard>

      <EnvDiagnostics compact />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-bg-secondary/40 p-4">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-1 font-medium text-sm break-all">{value}</p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-text-muted text-xs">{label}</dt>
      <dd className="font-mono text-xs text-text-primary break-all mt-0.5">{value}</dd>
    </div>
  )
}
