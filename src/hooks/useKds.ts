import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useServices } from '../context/services'

/** Abre la pantalla KDS de una estación: conexión, cola y acciones; la configuración llega con la cola. */
export function useKds(token: string, idEstacion: string) {
  const { kds } = useServices()
  const store = useMemo(() => kds.abrir(token, idEstacion), [kds, token, idEstacion])
  const vista = useSyncExternalStore(store.subscribe, store.snapshot)
  return { store, vista }
}
/** Hora local que se refresca cada `ms` para los temporizadores. */
export function useAhora(ms = 1000) {
  const [ahora, setAhora] = useState(0)
  useEffect(() => {
    const tick = () => setAhora(Date.now())
    tick()
    const timer = setInterval(tick, ms)
    return () => clearInterval(timer)
  }, [ms])
  return ahora
}
