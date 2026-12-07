import { http } from './http'
import { isNotFound } from '../domain/errors'
import type { GestionApi, VitrinaApi } from '../domain/ports'
import type { CategoriaCarta, MenuDia, Modalidad } from '../domain/models'
import type { Corporativo } from '../domain/corporativo'

const securityEntities = new Set(['rutasseguridad', 'tiposacceso', 'roles', 'rolescorporativos', 'parametrosseguridad', 'acciones', 'recursos', 'operaciones'])
const MAX_PAGES = 100
const base = (entity: string) => securityEntities.has(entity) ? '/security' : '/gestion'

export const vitrinaApi: VitrinaApi = {
  async carta(signal) { return (await http<{ data: CategoriaCarta[] }>('/carta', { component: 'VitrinaPage', signal })).data },
  async corporativo(signal) { return (await http<{ data: Corporativo | null }>('/carta/corporativo', { component: 'VitrinaPage', signal })).data },
  async modalidades(signal) { return (await http<{ data: Modalidad[] }>('/carta/modalidades', { component: 'VitrinaPage', signal })).data },
  async menuDelDia(signal) {
    try { return (await http<{ data: MenuDia }>('/carta/menu-del-dia', { component: 'VitrinaPage', signal })).data }
    catch (error) { if (isNotFound(error)) return null; throw error }
  },
}
export const gestionApi: GestionApi = {
  /** Trae todas las páginas del servidor (100 por petición); la vista se pagina aparte. */
  async list(entity, token, signal) {
    const rows: never[] = []
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await http<{ data: never[]; meta?: { pages: number } }>(`${base(entity)}/${entity}?limit=100&page=${page}`, { component: 'GestionPage', token, signal })
      rows.push(...res.data)
      if (page >= (res.meta?.pages ?? 1)) break
    }
    return rows
  },
  save: (entity, token, id, body) => http(`${base(entity)}/${entity}${id ? `/${id}` : ''}`, { component: 'GestionPage', token, method: id ? 'PATCH' : 'POST', body }),
  remove: (entity, token, id) => http<void>(`${base(entity)}/${entity}/${id}`, { component: 'GestionPage', token, method: 'DELETE' }),
}
