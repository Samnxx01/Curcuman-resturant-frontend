import { catalogoEditPayload, catalogoEditVacio, catalogoToDraft } from '../domain/roles'
import { useEntityForm } from './useEntityForm'

/** CRUD completo de un catálogo de seguridad simple (recursos u operaciones). */
export const useCatalogoForm = (entity: 'recursos' | 'operaciones', token: string) => useEntityForm({
  entity, token, blank: catalogoEditVacio, toDraft: catalogoToDraft,
  toPayload: (draft, rows) => catalogoEditPayload(entity, draft, rows), label: row => row.nombre,
})
