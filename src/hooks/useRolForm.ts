import { useState } from 'react'
import { errorMessage } from '../domain/errors'
import { createdId } from '../domain/forms'
import { accionPayload, accionVacia, agruparAcciones, catalogoVacio, codigoDe, operacionPayload, opcionesCatalogo, recursoPayload,
  rolPayload, rolToDraft, rolVacio, setGrupo, toggleAccion } from '../domain/roles'
import type { AccionDraft, CatalogoDraft, GrupoAcciones } from '../domain/roles'
import { useCrud } from './useCrud'
import { useEntityForm } from './useEntityForm'
import { useToggle } from './useToggle'

/** Estado de un mini formulario "+" que crea un registro de catálogo y devuelve su id. */
function useCatalogoCreator(create: (body: unknown) => Promise<{ value: unknown } | null>, toPayload: (d: CatalogoDraft) => unknown,
  setError: (message: string) => void, onCreated: (id: string) => void) {
  const [abierto, setAbierto] = useState(false)
  const [draft, setDraft] = useState<CatalogoDraft>(catalogoVacio)
  async function crear() {
    let payload
    try { payload = toPayload(draft) } catch (cause) { setError(errorMessage(cause)); return }
    const result = await create(payload)
    if (!result) return
    const id = createdId(result.value)
    if (id) onCreated(id)
    setDraft(catalogoVacio())
  }
  return { abierto, draft, crear, alternar: () => setAbierto(value => !value), set: (patch: Partial<CatalogoDraft>) => setDraft(current => ({ ...current, ...patch })) }
}

export function useRolForm(token: string) {
  const acciones = useCrud('acciones', token)
  const recursos = useCrud('recursos', token)
  const operaciones = useCrud('operaciones', token)
  const form = useEntityForm({ entity: 'roles', token, blank: rolVacio, toDraft: rolToDraft,
    toPayload: (draft, roles) => rolPayload(draft, acciones.rows, roles), label: row => row.nombre })
  const [creando, setCreando] = useState(false)
  const [accionDraft, setAccionDraft] = useState<AccionDraft>(accionVacia)
  const nuevoRecurso = useCatalogoCreator(recursos.create, d => recursoPayload(d, recursos.rows), recursos.setError, id => setAccionDraft(current => ({ ...current, idRecurso: id })))
  const nuevaOperacion = useCatalogoCreator(operaciones.create, d => operacionPayload(d, operaciones.rows), operaciones.setError, id => setAccionDraft(current => ({ ...current, idOperacion: id })))
  async function crearAccion() {
    let payload
    try { payload = accionPayload(accionDraft, acciones.rows) } catch (cause) { acciones.setError(errorMessage(cause)); return }
    const result = await acciones.create(payload)
    if (!result) return
    const id = createdId(result.value)
    if (id) form.setDraft(current => ({ ...current, idAcciones: [...current.idAcciones, id] }))
    setAccionDraft(accionVacia())
  }
  return {
    ...form,
    ayuda: useToggle(),
    error: form.error || acciones.error || recursos.error || operaciones.error,
    grupos: agruparAcciones(acciones.rows.filter(accion => accion.estado)),
    opcionesRecurso: opcionesCatalogo(recursos.rows),
    opcionesOperacion: opcionesCatalogo(operaciones.rows),
    toggleAccion: (id: string) => form.setDraft(current => toggleAccion(current, id)),
    toggleGrupo: (grupo: GrupoAcciones, marcar: boolean) => form.setDraft(current => setGrupo(current, grupo, marcar)),
    nuevoRecurso, nuevaOperacion,
    nuevaAccion: {
      abierto: creando, draft: accionDraft, crear: crearAccion,
      codigo: codigoDe(accionDraft, recursos.rows, operaciones.rows),
      alternar: () => setCreando(value => !value),
      set: (patch: Partial<AccionDraft>) => setAccionDraft(current => ({ ...current, ...patch })),
    },
  }
}
