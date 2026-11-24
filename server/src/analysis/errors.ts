import Anthropic from '@anthropic-ai/sdk'

export class AnalysisError extends Error {}

export function describeAnalysisFailure(error: unknown): string {
  if (error instanceof AnalysisError) return error.message
  if (error instanceof Anthropic.AuthenticationError) return 'La API key no es válida. Revisa server/.env'
  if (error instanceof Anthropic.PermissionDeniedError) return 'La API key no tiene permiso para usar este modelo'
  if (error instanceof Anthropic.RateLimitError) return 'Límite de uso alcanzado. Espera un momento o revisa tus créditos'
  if (error instanceof Anthropic.BadRequestError) return `Petición rechazada por la API: ${error.message}`
  if (error instanceof Anthropic.APIConnectionError) return 'No se pudo conectar con la API de Anthropic'
  return 'No se pudo analizar la pantalla'
}
