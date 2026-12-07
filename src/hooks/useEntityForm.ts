import { useState } from 'react'
import type { FormEvent } from 'react'
import { errorMessage } from '../domain/errors'
import type { Draft } from '../domain/forms'
import type { Entidad, EntidadTipos } from '../domain/models'
import { useCrud } from './useCrud'
import { usePaginacion } from './usePaginacion'
import { confirmar } from './useConfirmacion'

interface Config<E extends Entidad, D extends Draft> {
  entity: E; token: string
  blank: () => D
  toDraft: (row: EntidadTipos[E]) => D
  toPayload: (draft: D, rows: EntidadTipos[E][]) => unknown
  label: (row: EntidadTipos[E]) => string
}
/** Lógica común de los formularios de gestión: lista, borrador, editar, guardar, eliminar. */
export function useEntityForm<E extends Entidad, D extends Draft>({ entity, token, blank, toDraft, toPayload, label }: Config<E, D>) {
  const crud = useCrud(entity, token)
  const [draft, setDraft] = useState<D>(blank)
  const paginacion = usePaginacion(crud.rows)
  async function submit(event: FormEvent) {
    event.preventDefault()
    let payload: unknown
    try { payload = toPayload(draft, crud.rows) } catch (cause) { crud.setError(errorMessage(cause)); return }
    if (!(draft.id ? await crud.save(draft.id, payload) : await crud.create(payload))) return
    setDraft(blank())
  }
  return {
    rows: crud.rows, loading: crud.loading, visibles: paginacion.items, paginacion, error: crud.error, draft, setDraft, submit,
    set: (patch: Partial<D>) => setDraft(current => ({ ...current, ...patch })),
    setError: crud.setError,
    edit: (row: EntidadTipos[E]) => setDraft(toDraft(row)),
    cancel: () => setDraft(blank()),
    remove: async (row: EntidadTipos[E]) => { if (await confirmar(`¿Eliminar "${label(row)}"?`)) await crud.remove(row.id) },
  }
}
