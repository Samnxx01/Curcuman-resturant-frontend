import type { Entidad } from './models'

export type ToastKind = 'ok' | 'error' | 'info'
export interface Toast { id: number; kind: ToastKind; message: string }
export const TOAST_MS = 4500
const MAX_TOASTS = 5

/** Añade un aviso; si hay demasiados descarta los más antiguos. */
export const agregarToast = (list: Toast[], toast: Toast): Toast[] => [...list, toast].slice(-MAX_TOASTS)
export const quitarToast = (list: Toast[], id: number): Toast[] => list.filter(toast => toast.id !== id)

const etiquetas: Record<Entidad, { nombre: string; femenino: boolean }> = {
  corporativo: { nombre: 'Identidad corporativa', femenino: true }, parametrosseguridad: { nombre: 'Límite de acciones', femenino: false }, categorias: { nombre: 'Categoría', femenino: true }, productos: { nombre: 'Producto', femenino: false },
  menus: { nombre: 'Menú del día', femenino: false }, modalidades: { nombre: 'Modalidad', femenino: true }, rutasseguridad: { nombre: 'Ruta', femenino: true },
  tiposacceso: { nombre: 'Tipo de acceso', femenino: false }, roles: { nombre: 'Rol', femenino: false }, rolescorporativos: { nombre: 'Rol corporativo', femenino: false },
  acciones: { nombre: 'Acción', femenino: true }, recursos: { nombre: 'Recurso', femenino: false }, operaciones: { nombre: 'Operación', femenino: true },
}
export type Operacion = 'creado' | 'actualizado' | 'eliminado'
/** "Rol creado", "Acción eliminada"… concuerda el género con la entidad. */
export function mensajeOperacion(entity: Entidad, operacion: Operacion): string {
  const { nombre, femenino } = etiquetas[entity]
  const participio = femenino ? operacion.replace(/o$/, 'a') : operacion
  return `${nombre} ${participio}`
}
