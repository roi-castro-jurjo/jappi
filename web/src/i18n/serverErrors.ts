import { messages } from './store'

export interface ServerErrorBody {
  error?: string
  detail?: string
}

export function serverErrorMessage(body: ServerErrorBody | null, status: number): string {
  const { server } = messages()
  if (!body) return server.unreachable
  const message = body.error ? server.errors[body.error] : undefined
  if (!message) return server.unknownError(status)
  return body.detail ? `${message}: ${body.detail}` : message
}

export async function readServerError(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as ServerErrorBody | null
  return serverErrorMessage(body, response.status)
}
