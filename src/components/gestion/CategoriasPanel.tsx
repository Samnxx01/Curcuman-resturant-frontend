import { useCategoriaForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, TextField } from '../ui/fields'
import { FormActions, RowActions } from './Actions'
import { Paginador } from '../ui/Paginador'

export function CategoriasPanel({ token, onView }: { token: string; onView: (nuevaPestana: boolean) => void }) {
  const form = useCategoriaForm(token)
  return <div className="panel-grid">
    <form onSubmit={form.submit} className="card">
      <h3>{form.draft.id ? 'Editar categoría' : 'Nueva categoría'}</h3>
      <TextField label="Nombre" value={form.draft.nombre} onChange={e => form.set({ nombre: e.target.value })} maxLength={100} required />
      <TextField label="Descripción" value={form.draft.descripcion} onChange={e => form.set({ descripcion: e.target.value })} maxLength={500} />
      <p className="ayuda">El orden se asigna automaticamente al crear y se conserva al editar.</p>
      <CheckField label="Es especialidad (solo así aparece en la carta, dentro del menú «Especialidades»)" checked={form.draft.esEspecialidad} onChange={e => form.set({ esEspecialidad: e.target.checked })} />
      <CheckField label="Visible en la carta" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
    </form>
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Orden</th><th>Nombre</th><th>Especialidad</th><th>Estado</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}><td>{row.orden}</td><td>{row.nombre}</td><td>{row.esEspecialidad ? 'Sí' : 'No'}</td><td>{row.estado ? 'Visible' : 'Oculta'}</td>
          <RowActions onView={onView} onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
        {form.loading && <tr><td colSpan={5}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={5} className="vacio">Aún no hay categorías. Crea la primera (por ejemplo, Entradas).</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
