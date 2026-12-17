import Anthropic from '@anthropic-ai/sdk'

export type AnalysisErrorCode = 'refused' | 'truncated' | 'invalid-format'

export class AnalysisError extends Error {
  readonly code: AnalysisErrorCode

  constructor(code: AnalysisErrorCode) {
    super(code)
    this.code = code
  }
}

export interface FailureDescription {
  error: string
  detail?: string
}

export function describeAnalysisFailure(error: unknown): FailureDescription {
  if (error instanceof AnalysisError) return { error: error.code }
  if (error instanceof Anthropic.AuthenticationError) return { error: 'invalid-api-key' }
  if (error instanceof Anthropic.PermissionDeniedError) return { error: 'permission-denied' }
  if (error instanceof Anthropic.RateLimitError) return { error: 'rate-limited' }
  if (error instanceof Anthropic.BadRequestError) return { error: 'bad-request', detail: error.message }
  if (error instanceof Anthropic.APIConnectionError) return { error: 'connection-failed' }
  return { error: 'analysis-failed' }
}
