import { useState } from 'react'
import { errorMessage } from '../../../lib/api/apiError'
import { useBillingAlert, useSaveBillingAlert } from '../../../portal/query/hooks'
import { usePortalToast } from '../feedback/PortalToastProvider'
import { PortalField, PortalInput } from '../forms/PortalFormFields'
import { PortalActionButton } from '../layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState } from '../ui'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Quem da equipe recebe um e-mail quando a cobrança precisa de alguém. */
export default function BillingAlertPanel() {
  const toast = usePortalToast()
  const alert = useBillingAlert()
  const save = useSaveBillingAlert()
  const [draft, setDraft] = useState<string | null>(null)

  if (alert.isError) return <PortalErrorState message={errorMessage(alert.error)} onRetry={() => void alert.refetch()} />
  if (!alert.data) return null
  const current = alert.data.email
  const email = (draft ?? current).trim()
  const valid = EMAIL.test(email)

  async function submit() {
    try {
      const saved = await save.mutateAsync(email)
      setDraft(null)
      if (saved.sent) toast.success(`Salvo. Enviamos um e-mail de teste para ${saved.email}.`)
      else toast.error('O endereço foi salvo, mas o e-mail de teste não saiu. Tente de novo em alguns minutos.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <PortalDataCard title="Alertas de cobrança por e-mail">
      <div className="space-y-4 p-4">
        <p className="text-sm text-text-secondary">
          Avisamos neste e-mail quando o Asaas ou a Stripe parar de cobrar e quando uma devolução precisar que a equipe autorize ou transfira.
        </p>
        {current ? null : <p className="text-sm text-warning">Hoje ninguém é avisado. Escolha um e-mail.</p>}
        <div className="flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <PortalField label="E-mail que recebe os alertas" error={email && !valid ? 'Escreva um e-mail completo, como nome@empresa.com.br.' : undefined}>
              <PortalInput
                type="email"
                inputMode="email"
                autoComplete="off"
                maxLength={254}
                value={draft ?? current}
                onChange={(e) => setDraft(e.target.value)}
              />
            </PortalField>
          </div>
          <PortalActionButton variant="primary" onClick={() => void submit()} disabled={!valid || save.isPending}>
            {save.isPending ? 'Aguarde…' : email === current ? 'Enviar teste' : 'Salvar e enviar teste'}
          </PortalActionButton>
        </div>
      </div>
    </PortalDataCard>
  )
}
