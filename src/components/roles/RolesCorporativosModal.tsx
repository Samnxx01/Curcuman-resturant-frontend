import { useRolCorporativoForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { Modal } from '../ui/Modal'
import { Paginador } from '../ui/Paginador'
import { CheckField, Notice, TextField } from '../ui/fields'
import { FormActions, RowActions } from '../gestion/Actions'

/** CRUD del catálogo de roles corporativos (Cliente, Invitado…). El marcado “por defecto” es el que recibe el registro público. */
export function RolesCorporativosModal({ token, onClose }: { token: string; onClose: () => void }) {
  const form = useRolCorporativoForm(token)
  return <Modal title="Roles corporativos" onClose={onClose}>
    <div className="panel-grid">
      <form onSubmit={form.submit} className="card">
        <h3>{form.draft.id ? 'Editar rol corporativo' : 'Nuevo rol corporativo'}</h3>
        <TextField label="Nombre" value={form.draft.nombre} onChange={e => form.set({ nombre: e.target.value })} maxLength={100} required />
        <TextField label="Descripción" value={form.draft.descripcion} onChange={e => form.set({ descripcion: e.target.value })} maxLength={500} />
        <CheckField label="Activo" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
        <CheckField label="Por defecto en el registro" checked={form.draft.porDefecto} onChange={e => form.set({ porDefecto: e.target.checked })} />
        <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
      </form>
      <div>
        {form.error && <Notice kind="error">{form.error}</Notice>}
        <table className="tabla"><thead><tr><th>Nombre</th><th>Estado</th><th>Registro</th><th /></tr></thead><tbody>
          {form.visibles.map(row => <tr key={row.id}><td>{row.nombre}{row.sistema && <span className="nuevo">SISTEMA</span>}</td>
            <td>{row.estado ? 'Activo' : 'Inactivo'}</td><td>{row.porDefecto ? 'Por defecto' : ''}</td>
            <RowActions onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
          {form.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay roles corporativos. Ejecuta el bootstrap o crea el primero.</td></tr>}
        </tbody></table>
        <Paginador {...form.paginacion} />
      </div>
    </div>
  </Modal>
}
