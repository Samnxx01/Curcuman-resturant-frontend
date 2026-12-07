import { FormError } from './errors'
import type { Draft } from './forms'
import type { Accion, Rol } from './models'

export interface RolDraft extends Draft { esSuperUsuario: boolean; nombre: string; descripcion: string; estado: boolean; idAcciones: string[] }
export const rolVacio = (): RolDraft => ({ id: null, nombre: '', descripcion: '', estado: true, esSuperUsuario: false, idAcciones: [] })
export const rolToDraft = (row: Rol): RolDraft => ({ id: row.id, nombre: row.nombre, descripcion: row.descripcion, estado: row.estado, esSuperUsuario: Boolean(row.esSuperUsuario), idAcciones: [...row.idAcciones] })
/** Solo se envían acciones activas: el backend rechaza referencias a acciones inactivas. */
export function rolPayload(d: RolDraft, acciones: Accion[], roles: Rol[] = []) {
  if (!d.nombre.trim()) throw new FormError('El nombre del rol es obligatorio.')
  if (roles.some(rol => rol.id !== d.id && rol.nombre.trim().toLowerCase() === d.nombre.trim().toLowerCase())) throw new FormError(`Ya existe un rol llamado "${d.nombre.trim()}".`)
  const activas = new Set(acciones.filter(accion => accion.estado).map(accion => accion.id))
  return { nombre: d.nombre.trim(), descripcion: d.descripcion.trim(), estado: d.estado, esSuperUsuario: d.esSuperUsuario, idAcciones: [...new Set(d.idAcciones)].filter(id => activas.has(id)) }
}
export const toggleAccion = (d: RolDraft, id: string): RolDraft =>
  ({ ...d, idAcciones: d.idAcciones.includes(id) ? d.idAcciones.filter(item => item !== id) : [...d.idAcciones, id] })

export interface GrupoAcciones { recurso: string; acciones: Accion[] }
/** Agrupa por recurso (lo anterior a ":" en el código) para que la lista sea legible. */
export function agruparAcciones(acciones: Accion[]): GrupoAcciones[] {
  const grupos = new Map<string, Accion[]>()
  for (const accion of acciones) {
    const recurso = accion.codigo.split(':')[0]
    grupos.set(recurso, [...(grupos.get(recurso) ?? []), accion])
  }
  return [...grupos].sort(([a], [b]) => a.localeCompare(b)).map(([recurso, items]) => ({ recurso, acciones: items.sort((a, b) => a.codigo.localeCompare(b.codigo)) }))
}
export type EstadoGrupo = 'todas' | 'algunas' | 'ninguna'
export function estadoGrupo(grupo: GrupoAcciones, seleccionadas: string[]): EstadoGrupo {
  const marcadas = grupo.acciones.filter(accion => seleccionadas.includes(accion.id)).length
  return marcadas === 0 ? 'ninguna' : marcadas === grupo.acciones.length ? 'todas' : 'algunas'
}
export function setGrupo(d: RolDraft, grupo: GrupoAcciones, marcar: boolean): RolDraft {
  const ids = grupo.acciones.map(accion => accion.id)
  const resto = d.idAcciones.filter(id => !ids.includes(id))
  return { ...d, idAcciones: marcar ? [...resto, ...ids] : resto }
}

/** Un catálogo simple (recurso u operación) con código y nombre. */
export interface CatalogoDraft { codigo: string; nombre: string }
export const catalogoVacio = (): CatalogoDraft => ({ codigo: '', nombre: '' })
const existeCodigo = (items: { codigo: string }[], codigo: string) => items.some(item => item.codigo.toLowerCase() === codigo.toLowerCase())
export function recursoPayload(d: CatalogoDraft, existentes: { codigo: string }[] = []) {
  const codigo = d.codigo.trim()
  if (existeCodigo(existentes, codigo)) throw new FormError(`El recurso "${codigo}" ya existe; selecciónalo en la lista.`)
  if (!/^[a-z][a-zA-Z0-9]*$/.test(codigo)) throw new FormError('El código del recurso debe empezar con minúscula y usar solo letras y números (ej. pedidos).')
  return { nombre: d.nombre.trim() || codigo, codigo, estado: true }
}
export function operacionPayload(d: CatalogoDraft, existentes: { codigo: string }[] = []) {
  const codigo = d.codigo.trim()
  if (existeCodigo(existentes, codigo)) throw new FormError(`La operación "${codigo}" ya existe; selecciónala en la lista.`)
  if (!/^[a-zA-Z]+$/.test(codigo)) throw new FormError('El código de la operación solo admite letras (ej. read, create, approve).')
  return { nombre: d.nombre.trim() || codigo, codigo, estado: true }
}
export interface OpcionCatalogo { id: string; etiqueta: string }
export const opcionesCatalogo = (items: { id: string; nombre: string; codigo: string; estado: boolean }[]): OpcionCatalogo[] =>
  items.filter(item => item.estado).map(item => ({ id: item.id, etiqueta: `${item.nombre} (${item.codigo})` })).sort((a, b) => a.etiqueta.localeCompare(b.etiqueta))

/** Una acción relaciona un recurso con una operación; su código lo deriva el servidor. */
export interface AccionDraft { idRecurso: string; idOperacion: string; nombre: string }
export const accionVacia = (): AccionDraft => ({ idRecurso: '', idOperacion: '', nombre: '' })
export function accionPayload(d: AccionDraft, existentes: Accion[] = []) {
  if (!d.idRecurso) throw new FormError('Elige el recurso.')
  if (!d.idOperacion) throw new FormError('Elige la operación.')
  const repetida = existentes.find(accion => accion.idRecurso === d.idRecurso && accion.idOperacion === d.idOperacion)
  if (repetida) throw new FormError(`La acción "${repetida.codigo}" ya existe; márcala en la lista.`)
  return { idRecurso: d.idRecurso, idOperacion: d.idOperacion, ...(d.nombre.trim() ? { nombre: d.nombre.trim() } : {}) }
}
export function codigoDe(d: AccionDraft, recursos: { id: string; codigo: string }[], operaciones: { id: string; codigo: string }[]) {
  const recurso = recursos.find(item => item.id === d.idRecurso)?.codigo
  const operacion = operaciones.find(item => item.id === d.idOperacion)?.codigo
  return recurso && operacion ? `${recurso}:${operacion}` : ''
}

/** Borrador para gestionar (crear/editar) un recurso u operación desde su propio modal. */
export interface CatalogoEditDraft { id: string | null; codigo: string; nombre: string; estado: boolean }
export const catalogoEditVacio = (): CatalogoEditDraft => ({ id: null, codigo: '', nombre: '', estado: true })
export const catalogoToDraft = (row: { id: string; codigo: string; nombre: string; estado: boolean }): CatalogoEditDraft =>
  ({ id: row.id, codigo: row.codigo, nombre: row.nombre, estado: row.estado })
/** Valida con las mismas reglas que el alta rápida, sin contar el propio registro como duplicado. */
export function catalogoEditPayload(entity: 'recursos' | 'operaciones', d: CatalogoEditDraft, existentes: { id: string; codigo: string }[]) {
  const base = { codigo: d.codigo, nombre: d.nombre }
  const otros = existentes.filter(item => item.id !== d.id)
  const payload = entity === 'recursos' ? recursoPayload(base, otros) : operacionPayload(base, otros)
  return { ...payload, estado: d.estado }
}
