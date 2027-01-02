import { useState } from 'react'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalConfirmDialog from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import PortalCheck from '../../components/portal/forms/PortalCheck'
import { PortalField, PortalInput, PortalTextarea } from '../../components/portal/forms/PortalFormFields'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { ProfileTemplate, ProfileTemplatePermission, SaveProfileTemplateRequest } from '../../portal/api/schema'
import { useProfileTemplateMutations, useProfileTemplates } from '../../portal/query/hooks'

/** `code` nulo: perfil novo. */
type Draft = SaveProfileTemplateRequest & { code: string | null }

const NEW_PROFILE: Draft = { code: null, name: '', description: '', active: true, permissionCodes: [] }

const companies = (count: number) => (count === 1 ? '1 empresa' : `${count} empresas`)

/** O cadastro de perfis: cada empresa nova recebe uma cópia dos ativos e pode mudar a dela. */
export default function PortalProfilesPage() {
  const toast = usePortalToast()
  const profiles = useProfileTemplates()
  const { save, copy } = useProfileTemplateMutations()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [copying, setCopying] = useState<ProfileTemplate | null>(null)

  if (profiles.isLoading) return <PortalLoadingState label="Carregando perfis…" />
  if (profiles.isError || !profiles.data) {
    return <PortalErrorState message={errorMessage(profiles.error)} onRetry={() => void profiles.refetch()} />
  }
  const { templates, permissions } = profiles.data

  async function submit({ code, ...body }: Draft) {
    if (!body.name.trim()) return toast.error('Dê um nome ao perfil.')
    if (body.permissionCodes.length === 0) return toast.error('Escolha o que o perfil pode fazer.')
    try {
      await save.mutateAsync({ code, body })
      toast.success(code ? 'Perfil salvo. Vale para as empresas novas.' : 'Perfil criado. As empresas novas já nascem com ele.')
      setDraft(null)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  async function confirmCopy(template: ProfileTemplate) {
    try {
      const result = await copy.mutateAsync(template.code)
      toast.success(`${template.name}: ${companies(result.companies)} agora ${result.companies === 1 ? 'tem' : 'têm'} este perfil.`)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setCopying(null)
    }
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Perfis das empresas"
        description="Cada empresa nova no SaleFast recebe uma cópia dos perfis ativos e pode mudar a dela. Mudar aqui não altera o acesso de quem já usa."
        actions={
          <PortalActionButton variant="primary" onClick={() => setDraft(NEW_PROFILE)} disabled={save.isPending}>
            Novo perfil
          </PortalActionButton>
        }
      />

      {draft ? (
        <ProfileForm
          key={draft.code ?? 'new'}
          draft={draft}
          permissions={permissions}
          saving={save.isPending}
          onChange={setDraft}
          onSave={() => void submit(draft)}
          onCancel={() => setDraft(null)}
        />
      ) : null}

      <PortalDataCard title="Perfis">
        <PortalDataGrid
          rows={templates}
          rowKey={(t) => t.code}
          columns={[
            {
              id: 'name',
              header: 'Perfil',
              render: (t) => (
                <>
                  <span className="font-semibold text-text-primary">{t.name}</span>
                  <span className="block text-xs text-text-muted">{t.description}</span>
                </>
              ),
            },
            {
              id: 'permissions',
              header: 'Pode fazer',
              render: (t) => (t.isProtected ? 'Tudo' : `${t.permissionCodes.length} de ${permissions.length} ações`),
            },
            {
              id: 'state',
              header: 'Situação',
              render: (t) =>
                t.isProtected ? (
                  <PortalStatusBadge label="Protegido" tone="data" />
                ) : t.active ? (
                  <PortalStatusBadge label="Ativo" tone="success" />
                ) : (
                  <PortalStatusBadge label="Desligado" tone="muted" />
                ),
            },
          ]}
          actions={(t) =>
            t.isProtected ? null : (
              <div className="flex justify-end gap-2">
                {t.active && t.companiesWithout > 0 ? (
                  <PortalActionButton onClick={() => setCopying(t)} disabled={copy.isPending}>
                    Levar a {companies(t.companiesWithout)}
                  </PortalActionButton>
                ) : null}
                <PortalActionButton
                  onClick={() => {
                    const { code, name, description, active, permissionCodes } = t
                    setDraft({ code, name, description, active, permissionCodes })
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  disabled={save.isPending}
                >
                  Editar
                </PortalActionButton>
              </div>
            )
          }
        />
      </PortalDataCard>

      <PortalConfirmDialog
        open={copying !== null}
        title={`Levar ${copying?.name ?? ''} às empresas que já existem?`}
        description={`${companies(copying?.companiesWithout ?? 0)} ainda sem este perfil ${copying?.companiesWithout === 1 ? 'recebe' : 'recebem'} uma cópia. Ninguém muda de perfil sozinho: quem administra a empresa escolhe quem usa.`}
        confirmLabel="Levar"
        loading={copy.isPending}
        onConfirm={() => copying && void confirmCopy(copying)}
        onCancel={() => setCopying(null)}
      />
    </div>
  )
}

function ProfileForm({
  draft,
  permissions,
  saving,
  onChange,
  onSave,
  onCancel,
}: {
  draft: Draft
  permissions: ProfileTemplatePermission[]
  saving: boolean
  onChange: (draft: Draft) => void
  onSave: () => void
  onCancel: () => void
}) {
  const categories = [...new Set(permissions.map((p) => p.category))]
  const toggle = (code: string, on: boolean) =>
    onChange({
      ...draft,
      permissionCodes: on ? [...draft.permissionCodes, code] : draft.permissionCodes.filter((c) => c !== code),
    })

  return (
    <PortalDataCard title={draft.code ? 'Editar perfil' : 'Novo perfil'}>
      <div className="space-y-6 p-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <PortalField label="Nome" hint="Como aparece para as empresas. Ex.: Vendedor.">
            <PortalInput maxLength={60} value={draft.name} onChange={(e) => onChange({ ...draft, name: e.target.value })} />
          </PortalField>
          <PortalField label="Descrição" hint="Uma frase sobre o trabalho de quem usa este perfil.">
            <PortalTextarea
              maxLength={300}
              value={draft.description}
              onChange={(e) => onChange({ ...draft, description: e.target.value })}
            />
          </PortalField>
        </div>
        <PortalCheck
          label="Ativo: as empresas novas recebem este perfil"
          checked={draft.active}
          onChange={(active) => onChange({ ...draft, active })}
        />
        <div>
          <h3 className="text-sm font-medium text-text-primary">O que este perfil pode fazer</h3>
          <div className="mt-3 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <fieldset key={category} className="space-y-2">
                <legend className="mb-2 text-xs uppercase text-text-muted">{category}</legend>
                {permissions
                  .filter((p) => p.category === category)
                  .map((p) => (
                    <label key={p.code} className="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={draft.permissionCodes.includes(p.code)}
                        onChange={(e) => toggle(p.code, e.target.checked)}
                      />
                      <span>
                        <span className="text-text-primary">{p.name}</span>
                        <span className="block text-xs text-text-muted">{p.description}</span>
                      </span>
                    </label>
                  ))}
              </fieldset>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <PortalActionButton variant="primary" onClick={onSave} disabled={saving}>
            {draft.code ? 'Salvar perfil' : 'Criar perfil'}
          </PortalActionButton>
          <PortalActionButton onClick={onCancel} disabled={saving}>
            Cancelar
          </PortalActionButton>
        </div>
      </div>
    </PortalDataCard>
  )
}
