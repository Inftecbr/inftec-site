import { useState } from 'react'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalConfirmDialog, { PortalModalShell } from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput } from '../../components/portal/forms/PortalFormFields'
import PortalPageToolbar, { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { TeamMember } from '../../portal/api/schema'
import { dateTime, who } from '../../portal/format'
import { useBackofficeMe, useTeam, useTeamMutations } from '../../portal/query/hooks'

export default function PortalTeamPage() {
  const toast = usePortalToast()
  const [includeRevoked, setIncludeRevoked] = useState(false)
  const team = useTeam(includeRevoked)
  const me = useBackofficeMe()
  const { grant, revoke } = useTeamMutations()

  const [grantOpen, setGrantOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [revoking, setRevoking] = useState<TeamMember | null>(null)

  async function confirmGrant() {
    const value = email.trim()
    if (!value.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return
    }
    try {
      const member = await grant.mutateAsync(value)
      toast.success(`Acesso liberado para ${member.email ?? value}.`)
      setGrantOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirmRevoke() {
    if (!revoking) return
    try {
      await revoke.mutateAsync(revoking.identityId)
      toast.success('Acesso retirado. Vale a partir da próxima chamada dessa pessoa.')
      setRevoking(null)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Equipe INFTEC"
        description="Quem tem acesso ao back-office. A pessoa precisa entrar uma vez com o e-mail @inftec.com.br antes de receber acesso."
        actions={
          <PortalActionButton onClick={() => void team.refetch()} disabled={team.isFetching}>
            Atualizar
          </PortalActionButton>
        }
      />

      <PortalPageToolbar
        secondaryActions={
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={includeRevoked}
              onChange={(e) => setIncludeRevoked(e.target.checked)}
            />
            Mostrar acessos retirados
          </label>
        }
        primaryAction={
          <PortalActionButton
            variant="primary"
            onClick={() => {
              setEmail('')
              setGrantOpen(true)
            }}
          >
            Dar acesso
          </PortalActionButton>
        }
      />

      {team.isError ? (
        <PortalErrorState message={errorMessage(team.error)} onRetry={() => void team.refetch()} />
      ) : (
        <PortalDataCard title="Pessoas com acesso">
          <PortalDataGrid
            loading={team.isLoading}
            rows={team.data ?? []}
            rowKey={(m) => `${m.identityId}-${m.grantedAtUtc}`}
            emptyTitle="Ninguém com acesso"
            emptyMessage="Configure BACKOFFICE_FIRST_ADMIN_EMAIL no core para o primeiro administrador."
            columns={[
              {
                id: 'who',
                header: 'Pessoa',
                render: (m) => (
                  <span>
                    <span className="text-text-primary font-medium">{m.displayName || m.email || 'Sem nome'}</span>
                    {m.displayName && m.email ? <span className="block text-xs text-text-muted">{m.email}</span> : null}
                  </span>
                ),
              },
              {
                id: 'status',
                header: 'Acesso',
                render: (m) =>
                  m.active ? (
                    <PortalStatusBadge label="Ativo" tone="success" />
                  ) : (
                    <PortalStatusBadge label="Retirado" tone="muted" />
                  ),
              },
              {
                id: 'since',
                header: 'Desde',
                render: (m) => (
                  <span className="text-xs">
                    {dateTime(m.grantedAtUtc)}
                    <span className="block text-text-muted">por {who(m.grantedBy)}</span>
                  </span>
                ),
              },
              {
                id: 'revoked',
                header: 'Retirado',
                render: (m) =>
                  m.revokedAtUtc ? (
                    <span className="text-xs">
                      {dateTime(m.revokedAtUtc)}
                      <span className="block text-text-muted">por {who(m.revokedBy)}</span>
                    </span>
                  ) : (
                    '—'
                  ),
              },
            ]}
            actions={(m) =>
              m.active && m.identityId !== me.data?.identityId ? (
                <PortalActionButton onClick={() => setRevoking(m)}>Tirar acesso</PortalActionButton>
              ) : m.active ? (
                <span className="text-xs text-text-muted">Você</span>
              ) : null
            }
          />
        </PortalDataCard>
      )}

      <PortalModalShell
        open={grantOpen}
        title="Dar acesso ao back-office"
        description="Use o e-mail com que a pessoa entrou. Se ela ainda não entrou, peça para entrar uma vez e tente de novo."
        onClose={() => setGrantOpen(false)}
        footer={
          <>
            <PortalActionButton onClick={() => setGrantOpen(false)}>Cancelar</PortalActionButton>
            <PortalActionButton variant="primary" onClick={() => void confirmGrant()} disabled={grant.isPending}>
              {grant.isPending ? 'Aguarde…' : 'Dar acesso'}
            </PortalActionButton>
          </>
        }
      >
        <PortalField label="E-mail">
          <PortalInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@inftec.com.br"
            autoFocus
          />
        </PortalField>
      </PortalModalShell>

      <PortalConfirmDialog
        open={revoking !== null}
        title="Tirar acesso"
        description={`${revoking?.displayName || revoking?.email || 'Esta pessoa'} deixa de usar o back-office a partir da próxima chamada. O registro fica no histórico.`}
        confirmLabel="Tirar acesso"
        destructive
        loading={revoke.isPending}
        onCancel={() => setRevoking(null)}
        onConfirm={() => void confirmRevoke()}
      />
    </div>
  )
}
