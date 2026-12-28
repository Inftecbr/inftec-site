import { useState } from 'react'
import PortalDataGrid, { PortalStatusBadge } from '../../components/portal/data/PortalDataGrid'
import PortalConfirmDialog from '../../components/portal/feedback/PortalConfirmDialog'
import { usePortalToast } from '../../components/portal/feedback/PortalToastProvider'
import { PortalField, PortalInput } from '../../components/portal/forms/PortalFormFields'
import { PortalActionButton } from '../../components/portal/layout/PortalPageToolbar'
import { PortalDataCard, PortalErrorState, PortalLoadingState, PortalPageHeader } from '../../components/portal/ui'
import { errorMessage } from '../../lib/api/apiError'
import type { SaveWhatsAppMessagePriceRequest, WhatsAppMessagePrice } from '../../portal/api/schema'
import { calendarDay, messagePrice, parseAmount } from '../../portal/format'
import { useConfirmMessagePrice, useDeleteMessagePrice, useMessagePrices, useSaveMessagePrice } from '../../portal/query/hooks'

type Pending = { kind: 'save'; price: SaveWhatsAppMessagePriceRequest } | { kind: 'delete'; price: WhatsAppMessagePrice }

/** O preço que o SaleFast mostra aos clientes no site, na contratação e em cada número. */
export default function PortalMessagePricePage() {
  const toast = usePortalToast()
  const prices = useMessagePrices()
  const save = useSaveMessagePrice()
  const confirm = useConfirmMessagePrice()
  const remove = useDeleteMessagePrice()
  const [amount, setAmount] = useState('')
  const [validFrom, setValidFrom] = useState('')
  const [sourceUrl, setSourceUrl] = useState<string | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)

  if (prices.isLoading) return <PortalLoadingState label="Carregando o preço da Meta…" />
  if (prices.isError || !prices.data) return <PortalErrorState message={errorMessage(prices.error)} onRetry={() => void prices.refetch()} />

  const { current, all, needsCheck } = prices.data
  const source = sourceUrl ?? current.sourceUrl
  const busy = save.isPending || confirm.isPending || remove.isPending

  async function run(work: () => Promise<unknown>, done: string) {
    try {
      await work()
      toast.success(done)
      return true
    } catch (e) {
      toast.error(errorMessage(e))
      return false
    } finally {
      setPending(null)
    }
  }

  function review() {
    const value = parseAmount(amount)
    if (value === null || value <= 0 || value > 10) return toast.error('Escreva o preço de uma mensagem em reais, como 0,035.')
    if (Number(value.toFixed(6)) !== value) return toast.error('Use até 6 casas depois da vírgula, como 0,035.')
    if (!validFrom) return toast.error('Informe o dia em que o preço começa.')
    if (!/^https:\/\/\S+$/.test(source.trim())) return toast.error('Cole o endereço da página da Meta, começando com https://.')
    setPending({ kind: 'save', price: { amount: value, validFrom, sourceUrl: source.trim() } })
  }

  async function confirmPending() {
    if (pending?.kind === 'delete') {
      await run(() => remove.mutateAsync(pending.price.validFrom), 'Preço futuro apagado.')
    } else if (pending && (await run(() => save.mutateAsync(pending.price), 'Preço salvo.'))) {
      setAmount('')
      setValidFrom('')
      setSourceUrl(null)
    }
  }

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Preço da Meta no WhatsApp"
        description="Quanto a Meta cobra do cliente por mensagem, depois das 1.000 grátis do mês em cada número. O cliente vê este preço no site, na contratação e em Integrações."
      />

      <PortalDataCard title="Em vigor">
        <div className="space-y-3 p-4">
          <p className="text-2xl font-semibold text-text-primary">{messagePrice(current.amount)} por mensagem</p>
          <p className="text-sm text-text-muted">
            Vale desde {calendarDay(current.validFrom)}. Conferido na Meta em {calendarDay(current.checkedOn)}.{' '}
            <a className="text-data hover:underline" href={current.sourceUrl} target="_blank" rel="noreferrer">
              Abrir a tabela da Meta
            </a>
          </p>
          {needsCheck ? (
            <p role="status" className="rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm text-warning">
              Ninguém conferiu a tabela da Meta neste mês. Abra a tabela, procure a linha do Brasil em reais e veja se o preço continua{' '}
              {messagePrice(current.amount)}.
            </p>
          ) : null}
          <PortalActionButton
            variant={needsCheck ? 'primary' : undefined}
            disabled={busy}
            onClick={() => void run(() => confirm.mutateAsync(), 'Conferência registrada com a data de hoje.')}
          >
            Conferi, continua igual
          </PortalActionButton>
        </div>
      </PortalDataCard>

      <PortalDataCard title="A Meta mudou o preço">
        <div className="space-y-4 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <PortalField label="Preço por mensagem (R$)" hint="Como está na tabela da Meta, na linha do Brasil. Exemplo: 0,035.">
              <PortalInput inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </PortalField>
            <PortalField label="Começa em" hint="Pode ser uma data futura. Até lá, o cliente vê o preço em vigor.">
              <PortalInput type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} />
            </PortalField>
          </div>
          <PortalField label="Página da Meta com a tabela" hint="O cliente abre este endereço para conferir.">
            <PortalInput type="url" value={source} onChange={(e) => setSourceUrl(e.target.value)} />
          </PortalField>
          <PortalActionButton variant="primary" onClick={review} disabled={busy}>
            Salvar preço
          </PortalActionButton>
        </div>
      </PortalDataCard>

      <PortalDataCard title="Todos os preços">
        <PortalDataGrid
          rows={[...all].reverse()}
          rowKey={(price) => price.validFrom}
          columns={[
            { id: 'from', header: 'Começa em', render: (price) => calendarDay(price.validFrom) },
            { id: 'amount', header: 'Por mensagem', render: (price) => <span className="font-semibold">{messagePrice(price.amount)}</span> },
            {
              id: 'state',
              header: 'Situação',
              render: (price) =>
                price.validFrom === current.validFrom ? (
                  <PortalStatusBadge label="Em vigor" tone="success" />
                ) : price.validFrom > current.validFrom ? (
                  <PortalStatusBadge label="Ainda vai começar" tone="data" />
                ) : (
                  <PortalStatusBadge label="Encerrado" tone="muted" />
                ),
            },
            { id: 'checked', header: 'Conferido em', render: (price) => calendarDay(price.checkedOn) },
          ]}
          actions={(price) =>
            price.validFrom > current.validFrom ? (
              <PortalActionButton disabled={busy} onClick={() => setPending({ kind: 'delete', price })}>
                Apagar
              </PortalActionButton>
            ) : null
          }
        />
      </PortalDataCard>

      <PortalConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'delete' ? 'Apagar este preço?' : `Usar ${messagePrice(pending?.price.amount ?? 0)} por mensagem?`}
        description={
          pending?.kind === 'delete'
            ? `O preço de ${messagePrice(pending.price.amount)}, que começaria em ${calendarDay(pending.price.validFrom)}, deixa de existir. O preço em vigor não muda.`
            : pending
              ? `São ${messagePrice(pending.price.amount * 1000)} a cada 1.000 mensagens além das grátis, a partir de ${calendarDay(pending.price.validFrom)}. Todos os clientes passam a ver este preço nesse dia.`
              : ''
        }
        confirmLabel={pending?.kind === 'delete' ? 'Apagar' : 'Salvar preço'}
        destructive={pending?.kind === 'delete'}
        loading={busy}
        onConfirm={() => void confirmPending()}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}
