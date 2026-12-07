import type { Modalidad } from './models'

/** Clave de la modalidad guardada que sigue activa en la lista actual; si ya no existe, null (hay que elegir otra). */
export const modalidadVigente = (clave: string | null, activas: Modalidad[]): Modalidad | null => activas.find(item => item.clave === clave) ?? null
