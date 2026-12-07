import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { dynamicRoutesEnabled } from '../config'
import { buildRoutes } from '../domain/routes'
import type { DynamicRoute } from '../domain/routes'

/** Tabla de rutas: estática por defecto; con VITE_DYNAMIC_ROUTES=true suma el catálogo del backend (en vivo). */
export function useRouteTable(token?: string) {
  const { routes, realtime } = useServices()
  const [dynamic, setDynamic] = useState<DynamicRoute[]>([])
  const [revision, setRevision] = useState(0)
  // Token con el que ya se cargó el catálogo: mientras no coincida, una ruta desconocida puede ser aún una ruta parametrizada.
  const [cargadoPara, setCargadoPara] = useState<string | undefined | null>(null)
  useEffect(() => {
    if (!dynamicRoutesEnabled) return
    const controller = new AbortController()
    async function load() {
      try {
        const catalog = await routes.catalog(token, controller.signal)
        if (!controller.signal.aborted) setDynamic(catalog)
      } catch { /* Sin catálogo se usan las rutas por defecto. */ }
      if (!controller.signal.aborted) setCargadoPara(token)
    }
    void load()
    return () => controller.abort()
  }, [routes, token, revision])
  useEffect(() => {
    if (!dynamicRoutesEnabled) return
    return realtime.onCartaChanged(event => { if (!event || event.entity === 'rutasseguridad') setRevision(value => value + 1) })
  }, [realtime])
  return { table: buildRoutes(dynamicRoutesEnabled ? dynamic : []), cargando: dynamicRoutesEnabled && cargadoPara !== token }
}
