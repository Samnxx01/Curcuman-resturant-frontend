import { http } from './http'
import { urlInventario } from '../domain/inventario'
import type { InventarioApi } from '../domain/ports'

const MAX_PAGES = 100
const COMPONENT = 'InventarioPanel'

export const inventarioApi: InventarioApi = {
  /** Trae todas las páginas (100 por petición); `maxPaginas` limita historiales largos como el kárdex. */
  async list(entity, token, signal, maxPaginas = MAX_PAGES) {
    const rows: never[] = []
    for (let page = 1; page <= maxPaginas; page++) {
      const res = await http<{ data: never[]; meta?: { pages: number } }>(`/gestion/${urlInventario(entity)}?limit=100&page=${page}`, { component: COMPONENT, token, signal })
      rows.push(...res.data)
      if (page >= (res.meta?.pages ?? 1)) break
    }
    return rows
  },
  save: (entity, token, id, body) => http(`/gestion/${urlInventario(entity)}${id ? `/${id}` : ''}`, { component: COMPONENT, token, method: id ? 'PATCH' : 'POST', body }),
  remove: (entity, token, id) => http<void>(`/gestion/${urlInventario(entity)}/${id}`, { component: COMPONENT, token, method: 'DELETE' }),
  async registrarMovimiento(token, body) { await http('/gestion/inventario/movimientos', { component: COMPONENT, token, method: 'POST', body }) },
  async preparar(token, body) { await http('/gestion/inventario/preparaciones', { component: COMPONENT, token, method: 'POST', body }) },
}
