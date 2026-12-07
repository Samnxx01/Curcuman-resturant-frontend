import { ApiError } from '../domain/errors'

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')
interface Options { method?: string; token?: string; body?: unknown; signal?: AbortSignal; component: string }

/** Cliente HTTP único: JSON, timeout y cabecera de componente para el historial de consumo. */
export async function http<T>(path: string, { method, token, body, signal, component }: Options): Promise<T> {
  let response: Response
  try {
    response = await fetch(apiBase + path, {
      method: method ?? (body === undefined ? 'GET' : 'POST'),
      signal: signal ?? AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-Client-Component': component, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('No pudimos conectar con el servidor. Intenta de nuevo en un momento.', { cause: error })
  }
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(data?.message ?? 'No se pudo completar la solicitud.', response.status)
  if (!data) throw new Error('El servidor envió una respuesta inválida.')
  return data as T
}
