import { FormError } from './errors'

/** Unidades en que se parametriza la vigencia de la sesión. Un mes cuenta como 30 días. */
export type UnidadDuracion = 'minutos' | 'horas' | 'dias' | 'meses'
export const UNIDADES_DURACION: { id: UnidadDuracion; etiqueta: string; segundos: number }[] = [
  { id: 'minutos', etiqueta: 'Minutos', segundos: 60 }, { id: 'horas', etiqueta: 'Horas', segundos: 3600 },
  { id: 'dias', etiqueta: 'Días', segundos: 86400 }, { id: 'meses', etiqueta: 'Meses (30 días)', segundos: 2592000 },
]
/** Límites que acepta el servidor (segundos): 1 minuto a 365 días. */
export const TTL_MIN = 60
export const TTL_MAX = 31536000
const segundosDe = (unidad: UnidadDuracion) => UNIDADES_DURACION.find(item => item.id === unidad)?.segundos ?? 60

/** Valor guardado (segundos) expresado en la unidad más grande que lo divide exacto: 172800 → 2 días. */
export function duracionLegible(segundos: number | null): { valor: string; unidad: UnidadDuracion } {
  if (segundos === null) return { valor: '', unidad: 'minutos' }
  const mayor = [...UNIDADES_DURACION].reverse().find(item => segundos % item.segundos === 0) ?? UNIDADES_DURACION[0]
  return { valor: String(segundos / mayor.segundos), unidad: mayor.id }
}
/** Segundos a guardar para un valor y unidad escritos; vacío = null (usa la del servidor). Lanza FormError si no es válido. */
export function duracionASegundos(valor: string, unidad: UnidadDuracion): number | null {
  if (valor.trim() === '') return null
  const segundos = Number(valor) * segundosDe(unidad)
  if (!Number.isFinite(segundos) || !Number.isInteger(Math.round(segundos * 1000) / 1000) || segundos < TTL_MIN || segundos > TTL_MAX) {
    throw new FormError('La duración debe estar entre 1 minuto y 365 días, o vacía para usar la del servidor.')
  }
  return Math.round(segundos)
}
