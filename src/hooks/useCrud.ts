import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import type { Entidad, EntidadTipos } from '../domain/models'
import { mensajeOperacion } from '../domain/toasts'
import { useNotifier } from './useToasts'

/** Carga una entidad de /api/gestion y expone guardar/eliminar con recarga. */
export function useCrud<E extends Entidad>(entity: E, token: string) {
  const { gestion, realtime } = useServices()
  const notifier = useNotifier()
  const [rows, setRows] = useState<EntidadTipos[E][]>([])
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const data = await gestion.list(entity, token, controller.signal)
        if (!controller.signal.aborted) { setRows(data); setError(''); setLoading(false) }
      } catch (cause) { if (!controller.signal.aborted) { setError(errorMessage(cause)); setLoading(false) } }
    }
    void load()
    return () => controller.abort()
  }, [entity, token, revision, gestion])
  // Si otra persona modifica esta entidad, la lista se actualiza sola.
  useEffect(() => {
    const refrescar = (event: { entity: string } | null) => { if (!event || event.entity === entity) setRevision(value => value + 1) }
    const quitarCarta = realtime.onCartaChanged(refrescar)
    const quitarDatos = realtime.onDataChanged(token, refrescar)
    return () => { quitarCarta(); quitarDatos() }
  }, [realtime, entity, token])
  async function run<T>(action: () => Promise<T>, exito: string): Promise<{ value: T } | null> {
    try { const value = await action(); setRevision(current => current + 1); setError(''); notifier.show('ok', exito); return { value } }
    catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message); return null }
  }
  return {
    rows, error, loading,
    /** Errores de validación del formulario: se muestran en línea y como aviso. */
    setError: (message: string) => { setError(message); if (message) notifier.show('error', message) },
    save: async (id: string | null, body: unknown) => (await run(() => gestion.save(entity, token, id, body), mensajeOperacion(entity, id ? 'actualizado' : 'creado'))) !== null,
    create: (body: unknown) => run(() => gestion.save(entity, token, null, body), mensajeOperacion(entity, 'creado')),
    remove: async (id: string) => (await run(() => gestion.remove(entity, token, id), mensajeOperacion(entity, 'eliminado'))) !== null,
  }
}
