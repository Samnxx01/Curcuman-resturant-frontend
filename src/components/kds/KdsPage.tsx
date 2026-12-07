import { useEffect, useState } from 'react'
import { useServices } from '../../context/services'
import { errorMessage } from '../../domain/errors'
import type { EstacionVisible } from '../../domain/estaciones'
import { KdsScreen } from './KdsScreen'

/** Ruta /kds (selector de estación) y /kds/<idEstacion> (pantalla de esa estación). */
export function KdsPage({ token, basePath, path, go }: { token: string; basePath: string; path: string; go: (path: string) => void }) {
  const { estaciones } = useServices()
  const [visibles, setVisibles] = useState<EstacionVisible[]>([])
  const [error, setError] = useState('')
  const estacionId = path.startsWith(`${basePath}/`) ? decodeURIComponent(path.slice(basePath.length + 1)) : ''
  useEffect(() => {
    if (estacionId) return
    const controller = new AbortController()
    estaciones.visibles(token, controller.signal).then(setVisibles).catch(cause => { if (!controller.signal.aborted) setError(errorMessage(cause)) })
    return () => controller.abort()
  }, [estaciones, token, estacionId])
  if (estacionId) return <KdsScreen estacionId={estacionId} token={token} />
  return <section>
    <h1 className="titulo">KDS</h1>
    <p className="ayuda">Elige la estación cuya pantalla quieres abrir.</p>
    {error && <p className="notice error" role="alert">{error}</p>}
    <ul className="kds-selector">{visibles.map(item => <li key={item.id}>
      <a href={`${basePath}/${item.id}`} onClick={event => { event.preventDefault(); go(`${basePath}/${item.id}`) }}>{item.nombre}</a></li>)}</ul>
    {visibles.length === 0 && !error && <p className="vacio">No tienes estaciones disponibles.</p>}
  </section>
}
