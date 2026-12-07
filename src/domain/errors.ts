export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) { super(message); this.status = status }
}
/** Error de validación de formularios; su mensaje se muestra al usuario. */
export class FormError extends Error {}
export const errorMessage = (cause: unknown, fallback = 'No se pudo completar la operación.') => cause instanceof Error ? cause.message : fallback
export const isUnauthorized = (cause: unknown) => cause instanceof ApiError && cause.status === 401
export const isNotFound = (cause: unknown) => cause instanceof ApiError && cause.status === 404
