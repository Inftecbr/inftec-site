import type { ReactNode } from 'react'
import { useBackofficeMe } from '../../../portal/query/hooks'
import { errorMessage } from '../../../lib/api/apiError'
import PortalErrorState from '../ui/PortalErrorState'
import PortalLoadingState from '../ui/PortalLoadingState'

/**
 * O back-office é só da equipe INFTEC. Quem entrou mas não está na equipe vê esta tela, sem menu,
 * em vez de navegar por telas que recusariam cada chamada.
 */
export default function BackofficeAccessGate({
  children,
  fallbackShell,
}: {
  children: ReactNode
  fallbackShell: (content: ReactNode) => ReactNode
}) {
  const me = useBackofficeMe()

  if (me.isLoading) {
    return <>{fallbackShell(<PortalLoadingState label="Verificando acesso ao back-office…" />)}</>
  }

  if (me.isError) {
    return (
      <>
        {fallbackShell(
          <PortalErrorState
            title="Não foi possível verificar seu acesso"
            message={errorMessage(me.error)}
            onRetry={() => void me.refetch()}
          />
        )}
      </>
    )
  }

  if (!me.data?.isStaff) {
    return (
      <>
        {fallbackShell(
          <div className="rounded-xl border border-border bg-bg-secondary/50 px-6 py-12 max-w-xl">
            <p className="text-[10px] font-mono uppercase tracking-widest text-data">Back-office INFTEC</p>
            <h1 className="mt-2 text-2xl font-semibold text-text-primary">Sem acesso ao back-office</h1>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">
              Você entrou, mas ainda não faz parte da equipe com acesso. Peça a um administrador para liberar seu
              e-mail na tela Equipe. Depois, recarregue esta página.
            </p>
          </div>
        )}
      </>
    )
  }

  return <>{children}</>
}
