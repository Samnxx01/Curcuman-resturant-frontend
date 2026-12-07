import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import { useNotifier } from './useToasts'

/** Contrato mínimo que necesita un CRUD listado: lo cumplen EstacionesApi e InventarioApi. */
export interface CrudApi<E extends string> {
  list<T>(entity: E, token: string, signal?: AbortSignal, maxPaginas?: number): Promise<T[]>
  save(entity: E, token: string, id: string | null, body: unknown): Promise<unknown>
  remove(entity: E, token: string, id: string): Promise<void>
}
export interface OpcionesCrud { maxPaginas?: number; /** Otras entidades cuyo cambio también debe recargar esta lista. */ tambien?: readonly string[] }

/** Lista una entidad y expone guardar/eliminar con recarga, avisos y refresco en vivo. Cada subdominio lo especializa con su API y sus nombres. */
export function useEntidadCrud<E extends string, T>(api: CrudApi<E>, nombres: Record<E, string>, entity: E, token: string, { maxPaginas, tambien = [] }: OpcionesCrud = {}) {
  const { realtime } = useServices()
  const notifier = useNotifier()
  const [rows, setRows] = useState<T[]>([])
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const controller = new AbortController()
    api.list<T>(entity, token, controller.signal, maxPaginas)
      .then(data => { if (!controller.signal.aborted) { setRows(data); setError(''); setLoading(false) } })
      .catch(cause => { if (!controller.signal.aborted) { setError(errorMessage(cause)); setLoading(false) } })
    return () => controller.abort()
  }, [entity, token, revision, api, maxPaginas])
  const extra = tambien.join(',')
  useEffect(() => realtime.onDataChanged(token, event => { if (!event || event.entity === entity || extra.split(',').includes(event.entity)) setRevision(value => value + 1) }), [realtime, entity, token, extra])
  async function run(action: () => Promise<unknown>, hecho: string) {
    try { await action(); setRevision(current => current + 1); setError(''); notifier.show('ok', `${nombres[entity]} ${hecho}`); return true }
    catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message); return false }
  }
  return {
    rows, error, loading, setError,
    save: (id: string | null, body: unknown) => run(() => api.save(entity, token, id, body), id ? 'actualizado' : 'creado'),
    remove: (id: string) => run(() => api.remove(entity, token, id), 'eliminado'),
  }
}
