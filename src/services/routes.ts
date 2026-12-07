import { http } from './http'
import type { RoutesApi } from '../domain/ports'
import type { DynamicRoute } from '../domain/routes'

export const routesApi: RoutesApi = {
  async catalog(token, signal) {
    const data = await http<{ data: DynamicRoute[] }>('/catalogo/rutas?limit=100', { component: 'RouteCatalog', token, signal })
    return Array.isArray(data.data) ? data.data : []
  },
}
