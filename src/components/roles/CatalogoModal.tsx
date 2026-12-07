import { useCatalogoForm } from '../../hooks/useCatalogoForm'
import { Preloader } from '../ui/Preloader'
import { Modal } from '../ui/Modal'
import { Paginador } from '../ui/Paginador'
import { CheckField, Notice, TextField } from '../ui/fields'
import { FormActions, RowActions } from '../gestion/Actions'

const textos = {
  recursos: { titulo: 'Recursos', singular: 'recurso', codigo: 'Código del recurso', ejemplo: 'pedidos' },
  operaciones: { titulo: 'Operaciones', singular: 'operación', codigo: 'Código de la operación', ejemplo: 'read' },
} as const

/** CRUD de recursos u operaciones (los catálogos con los que se arman las acciones de un rol). */
export function CatalogoModal({ entity, token, onClose }: { entity: 'recursos' | 'operaciones'; token: string; onClose: () => void }) {
  const form = useCatalogoForm(entity, token)
  const t = textos[entity]
  return <Modal title={t.titulo} onClose={onClose}>
    <div className="panel-grid">
      <form onSubmit={form.submit} className="card">
        <h3>{form.draft.id ? `Editar ${t.singular}` : `Nuevo ${t.singular}`}</h3>
        <TextField label={t.codigo} placeholder={t.ejemplo} maxLength={50} value={form.draft.codigo} onChange={e => form.set({ codigo: e.target.value })} required />
        <TextField label="Nombre (opcional)" maxLength={100} value={form.draft.nombre} onChange={e => form.set({ nombre: e.target.value })} />
        <CheckField label="Activo" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
        <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
        <p className="ayuda">No se puede eliminar ni cambiar el código de un {t.singular} que ya usan acciones.</p>
      </form>
      <div>
        {form.error && <Notice kind="error">{form.error}</Notice>}
        <table className="tabla"><thead><tr><th>Código</th><th>Nombre</th><th>Estado</th><th /></tr></thead><tbody>
          {form.visibles.map(row => <tr key={row.id}><td>{row.codigo}{row.sistema && <span className="nuevo">SISTEMA</span>}</td><td>{row.nombre}</td>
            <td>{row.estado ? 'Activo' : 'Inactivo'}</td><RowActions onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
          {form.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay registros.</td></tr>}
        </tbody></table>
        <Paginador {...form.paginacion} />
      </div>
    </div>
  </Modal>
}
