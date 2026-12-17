import type { ErrorCode } from './locales/es'
import { messages, messagesFor } from './store'

export interface ServerErrorBody {
  error?: unknown
  detail?: string
}

export class AppError extends Error {
  readonly code: ErrorCode
  readonly detail?: string

  constructor(code: ErrorCode, detail?: string) {
    const message = messagesFor('en').errors[code]
    super(detail ? `${message}: ${detail}` : message)
    this.name = 'AppError'
    this.code = code
    this.detail = detail
  }
}

function isErrorCode(code: unknown): code is ErrorCode {
  return typeof code === 'string' && Object.hasOwn(messagesFor('en').errors, code)
}

export function errorFromBody(body: ServerErrorBody | null, status: number): AppError {
  if (!body) return new AppError('server-unreachable')
  if (isErrorCode(body.error)) return new AppError(body.error, body.detail)
  return new AppError('unexpected-status', String(status))
}

export async function serverError(response: Response): Promise<AppError> {
  const body = (await response.json().catch(() => null)) as ServerErrorBody | null
  return errorFromBody(body, response.status)
}

export function errorText(error: unknown): string {
  if (!(error instanceof AppError)) return error instanceof Error ? error.message : String(error)
  const text = messages().errors[error.code]
  return error.detail ? `${text}: ${error.detail}` : text
}
