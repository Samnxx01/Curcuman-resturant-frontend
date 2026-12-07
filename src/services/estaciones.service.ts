import { http } from './http'
import { urlEntidad } from '../domain/estaciones'
import type { ColaPaquete, EntidadEstacion, EstacionVisible, ResumenPlantilla } from '../domain/estaciones'
import type { EstacionesApi } from '../domain/ports'

const MAX_PAGES = 100
const COMPONENT = 'EstacionesPage'

export const estacionesApi: EstacionesApi = {
  /** Trae todas las páginas (100 por petición); la vista se pagina aparte. */
  async list(entity, token, signal, maxPaginas = MAX_PAGES) {
    const rows: never[] = []
    for (let page = 1; page <= maxPaginas; page++) {
      const res = await http<{ data: never[]; meta?: { pages: number } }>(`/gestion/${urlEntidad(entity as EntidadEstacion)}?limit=100&page=${page}`, { component: COMPONENT, token, signal })
      rows.push(...res.data)
      if (page >= (res.meta?.pages ?? 1)) break
    }
    return rows
  },
  save: (entity, token, id, body) => http(`/gestion/${urlEntidad(entity)}${id ? `/${id}` : ''}`, { component: COMPONENT, token, method: id ? 'PATCH' : 'POST', body }),
  remove: (entity, token, id) => http<void>(`/gestion/${urlEntidad(entity)}/${id}`, { component: COMPONENT, token, method: 'DELETE' }),
  async cola(token, idEstacion, signal) { return (await http<{ data: ColaPaquete }>(`/gestion/estaciones/${idEstacion}/cola`, { component: 'KdsPage', token, signal })).data },
  async visibles(token, signal) { return (await http<{ data: EstacionVisible[] }>('/gestion/estaciones/visibles', { component: 'KdsPage', token, signal })).data },
  async sembrarPlantilla(token, idSucursal) {
    return (await http<{ data: ResumenPlantilla }>('/gestion/estaciones/plantilla', { component: COMPONENT, token, method: 'POST', body: { idSucursal } })).data
  },
}
