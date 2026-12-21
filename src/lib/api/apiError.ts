export type ApiErrorKind =
  | 'network'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'server_error'
  | 'invalid_json'
  | 'http'
  | 'configuration'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly friendlyMessage: string
  readonly body?: unknown

  constructor(options: {
    kind: ApiErrorKind
    message: string
    friendlyMessage: string
    status?: number
    body?: unknown
  }) {
    super(options.message)
    this.name = 'ApiError'
    this.kind = options.kind
    this.friendlyMessage = options.friendlyMessage
    this.status = options.status
    this.body = options.body
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** Texto para o usuário a partir de qualquer erro de chamada. */
export function errorMessage(error: unknown, fallback = 'Não foi possível concluir a ação.'): string {
  if (isApiError(error)) return error.friendlyMessage
  if (error instanceof Error && error.message) return error.message
  return fallback
}
