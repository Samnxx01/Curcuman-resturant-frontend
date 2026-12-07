import { fijarTituloVista } from './useCorporativo'
import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { previewTokenOf, resolveRoute, withPreview } from '../domain/routes'
import type { RouteEntry } from '../domain/routes'

/** Navegación por History API; la pantalla efectiva la decide domain/routes según la tabla y la sesión. */
export function useRouter(table: RouteEntry[], authenticated: boolean) {
  const { preview: store } = useServices()
  const [url, setUrl] = useState(() => window.location.pathname)
  const [preview, setPreview] = useState(() => store.isValid(previewTokenOf(window.location.search)))
  const route = resolveRoute(url, authenticated, table, preview)
  const shown = preview && route.known ? withPreview(route.path, store.token()) : route.path
  /** `vistaPrevia` muestra la pantalla tal cual, aunque sea solo para visitantes. */
  const go = (next: string, vistaPrevia = false) => {
    window.history.pushState({}, '', vistaPrevia ? withPreview(next, store.token()) : next)
    setUrl(next); setPreview(vistaPrevia); window.scrollTo(0, 0)
  }
  useEffect(() => {
    const pop = () => { setUrl(window.location.pathname); setPreview(store.isValid(previewTokenOf(window.location.search))) }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [store])
  useEffect(() => {
    if (window.location.pathname + window.location.search !== shown) window.history.replaceState({}, '', shown)
    fijarTituloVista(route.title)
  }, [shown, route.title])
  return { route, go }
}
