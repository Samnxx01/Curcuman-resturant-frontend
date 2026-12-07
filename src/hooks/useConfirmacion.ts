import { useSyncExternalStore } from 'react'

export interface Confirmacion { mensaje: string; titulo: string; accion: string }
interface Pendiente extends Confirmacion { resolver: (acepta: boolean) => void }

/** Confirmación pendiente de la aplicación (una a la vez); la pinta `ConfirmacionHost`. */
let pendiente: Pendiente | null = null
const oyentes = new Set<() => void>()
const emitir = (siguiente: Pendiente | null) => { pendiente = siguiente; oyentes.forEach(oyente => oyente()) }
const suscribir = (oyente: () => void) => { oyentes.add(oyente); return () => { oyentes.delete(oyente) } }

export const responder = (acepta: boolean) => { const actual = pendiente; if (!actual) return; emitir(null); actual.resolver(acepta) }
export const cancelar = () => responder(false)

/** Reemplazo de `window.confirm`: abre el modal propio y resuelve `true` solo si se acepta. */
export function confirmar(mensaje: string, { titulo = 'Confirmar eliminación', accion = 'Eliminar' }: Partial<Omit<Confirmacion, 'mensaje'>> = {}) {
  cancelar()
  return new Promise<boolean>(resolver => emitir({ mensaje, titulo, accion, resolver }))
}
export const useConfirmacion = () => useSyncExternalStore(suscribir, () => pendiente)
