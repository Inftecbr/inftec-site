import { PortalActionButton } from '../layout/PortalPageToolbar'

/** Paginação do servidor: "1–25 de 80" com anterior/próxima. */
export default function PortalPagination({
  page,
  pageSize,
  total,
  onPageChange,
  disabled,
}: {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  disabled?: boolean
}) {
  if (total <= pageSize && page === 1) return null
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)
  const lastPage = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-text-muted">
      <span>
        {first}–{last} de {total}
      </span>
      <div className="flex gap-2">
        <PortalActionButton onClick={() => onPageChange(page - 1)} disabled={disabled || page <= 1}>
          Anterior
        </PortalActionButton>
        <PortalActionButton onClick={() => onPageChange(page + 1)} disabled={disabled || page >= lastPage}>
          Próxima
        </PortalActionButton>
      </div>
    </div>
  )
}
