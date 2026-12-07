import { useModalidadForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, TextField } from '../ui/fields'
import { FormActions, RowActions } from './Actions'
import { Paginador } from '../ui/Paginador'

/** Modalidades de compra que se ofrecen al entrar a la carta (recoger, domicilio…). Las activas aparecen como botones. */
export function ModalidadesPanel({ token, onView }: { token: string; onView: (nuevaPestana: boolean) => void }) {
  const form = useModalidadForm(token)
  return <div className="panel-grid">
    <form onSubmit={form.submit} className="card">
      <h3>{form.draft.id ? 'Editar modalidad' : 'Nueva modalidad'}</h3>
      <TextField label="Título del botón (Recoger)" value={form.draft.titulo} onChange={e => form.set({ titulo: e.target.value })} maxLength={40} required />
      <TextField label="Descripción (opcional)" value={form.draft.detalle} onChange={e => form.set({ detalle: e.target.value })} maxLength={120} />
      <p className="ayuda">El orden se asigna automaticamente al crear y se conserva al editar.</p>
      <CheckField label="Activa (visible al entrar a la carta)" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
    </form>
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Orden</th><th>Modalidad</th><th>Descripción</th><th>Estado</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}><td>{row.orden}</td><td>{row.titulo}</td><td>{row.detalle || '—'}</td><td>{row.estado ? 'Activa' : 'Inactiva'}</td>
          <RowActions onView={onView} onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
        {form.loading && <tr><td colSpan={5}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={5} className="vacio">Aún no hay modalidades. Sin ninguna activa, la carta se muestra directamente.</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
