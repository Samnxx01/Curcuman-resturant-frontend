import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import type { Categoria, Producto, Rol, User } from '../domain/models'

export interface CatalogosEstaciones { usuarios: User[]; roles: Rol[]; categorias: Categoria[]; productos: Producto[] }
/** Catálogos que las estaciones referencian (personas, roles, categorías, productos). Si falta permiso para uno, queda vacío. */
export function useCatalogosEstaciones(token: string): CatalogosEstaciones {
  const { users, gestion, realtime } = useServices()
  const [revision, setRevision] = useState(0)
  const [catalogos, setCatalogos] = useState<CatalogosEstaciones>({ usuarios: [], roles: [], categorias: [], productos: [] })
  useEffect(() => realtime.onDataChanged(token, event => { if (!event || ['users', 'roles', 'categorias', 'productos'].includes(event.entity)) setRevision(value => value + 1) }), [realtime, token])
  useEffect(() => {
    const controller = new AbortController()
    const seguro = <T,>(promesa: Promise<T[]>) => promesa.catch((): T[] => [])
    void Promise.all([seguro(users.list(token, controller.signal)), seguro(gestion.list('roles', token, controller.signal)),
      seguro(gestion.list('categorias', token, controller.signal)), seguro(gestion.list('productos', token, controller.signal))])
      .then(([usuarios, roles, categorias, productos]) => { if (!controller.signal.aborted) setCatalogos({ usuarios, roles, categorias, productos }) })
    return () => controller.abort()
  }, [token, users, gestion, revision])
  return catalogos
}
