import { useRolForm } from '../../hooks/useRolForm'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, TextArea, TextField } from '../ui/fields'
import { SelectBuscable } from '../ui/SelectBuscable'
import { FormActions, RowActions } from '../gestion/Actions'
import { AccionesChecklist } from './AccionesChecklist'
import { AyudaRoles } from './AyudaRoles'
import { CatalogoModal } from './CatalogoModal'
import { usePersistedToggle } from '../../hooks/useToggle'
import { Paginador } from '../ui/Paginador'

/** Parametriza roles y las acciones que permite cada uno. */
export function RolesPanel({ token }: { token: string }) {
  const form = useRolForm(token)
  const gestionRecursos = usePersistedToggle('modal:recursos')
  const gestionOperaciones = usePersistedToggle('modal:operaciones')
  return <div className="panel-grid">
    <form onSubmit={form.submit} className="card">
      <div className="label-row"><h3>{form.draft.id ? 'Editar rol' : 'Nuevo rol'}</h3>
        <button type="button" className="mas" aria-label="Ayuda sobre roles y permisos" title="Ayuda" onClick={form.ayuda.open}>?</button></div>
      {form.ayuda.on && <AyudaRoles onClose={form.ayuda.close} />}
      <TextField label="Nombre" maxLength={100} value={form.draft.nombre} onChange={e => form.set({ nombre: e.target.value })} required />
      <TextArea label="Descripción" rows={2} maxLength={500} value={form.draft.descripcion} onChange={e => form.set({ descripcion: e.target.value })} />
      <CheckField label="Activo" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      <CheckField label="Superusuario (puede conceder cualquier permiso)" checked={form.draft.esSuperUsuario} onChange={e => form.set({ esSuperUsuario: e.target.checked })} />
      <div className="field">
        <div className="label-row"><span>Acciones permitidas ({form.draft.idAcciones.length})</span>
          <button type="button" className="mas" aria-expanded={form.nuevaAccion.abierto} aria-label="Agregar acción" title="Agregar acción" onClick={form.nuevaAccion.alternar}>+</button></div>
        {form.nuevaAccion.abierto && <div className="inline-card">
          <SelectBuscable label="Recurso" value={form.nuevaAccion.draft.idRecurso} onChange={id => form.nuevaAccion.set({ idRecurso: id })} options={form.opcionesRecurso}
            action={<span className="actions"><button type="button" className="mas" aria-label="Gestionar recursos" title="Gestionar recursos (editar / eliminar)" onClick={gestionRecursos.open}>✎</button>
              <button type="button" className="mas" aria-expanded={form.nuevoRecurso.abierto} aria-label="Agregar recurso" title="Agregar recurso" onClick={form.nuevoRecurso.alternar}>+</button></span>} />
          {form.nuevoRecurso.abierto && <div className="inline-card">
            <TextField label="Código del recurso" placeholder="pedidos" maxLength={50} value={form.nuevoRecurso.draft.codigo}
              onChange={e => form.nuevoRecurso.set({ codigo: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevoRecurso.crear() } }} />
            <TextField label="Nombre (opcional)" placeholder="Pedidos" maxLength={100} value={form.nuevoRecurso.draft.nombre}
              onChange={e => form.nuevoRecurso.set({ nombre: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevoRecurso.crear() } }} />
            <button type="button" className="secondary" onClick={() => void form.nuevoRecurso.crear()}>Crear recurso</button>
          </div>}
          <SelectBuscable label="Operación" value={form.nuevaAccion.draft.idOperacion} onChange={id => form.nuevaAccion.set({ idOperacion: id })} options={form.opcionesOperacion}
            action={<span className="actions"><button type="button" className="mas" aria-label="Gestionar operaciones" title="Gestionar operaciones (editar / eliminar)" onClick={gestionOperaciones.open}>✎</button>
              <button type="button" className="mas" aria-expanded={form.nuevaOperacion.abierto} aria-label="Agregar operación" title="Agregar operación" onClick={form.nuevaOperacion.alternar}>+</button></span>} />
          {form.nuevaOperacion.abierto && <div className="inline-card">
            <TextField label="Código de la operación" placeholder="read" maxLength={50} value={form.nuevaOperacion.draft.codigo}
              onChange={e => form.nuevaOperacion.set({ codigo: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevaOperacion.crear() } }} />
            <TextField label="Nombre (opcional)" placeholder="Consultar" maxLength={100} value={form.nuevaOperacion.draft.nombre}
              onChange={e => form.nuevaOperacion.set({ nombre: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevaOperacion.crear() } }} />
            <button type="button" className="secondary" onClick={() => void form.nuevaOperacion.crear()}>Crear operación</button>
          </div>}
          <TextField label="Nombre de la acción (opcional)" placeholder="Ver pedidos" maxLength={100} value={form.nuevaAccion.draft.nombre}
            onChange={e => form.nuevaAccion.set({ nombre: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevaAccion.crear() } }} />
          <p className="ayuda">Código: <code>{form.nuevaAccion.codigo || 'recurso:operacion'}</code></p>
          <button type="button" className="secondary" onClick={() => void form.nuevaAccion.crear()}>Crear acción</button>
        </div>}
        <AccionesChecklist grupos={form.grupos} seleccionadas={form.draft.idAcciones} onToggle={form.toggleAccion} onToggleGrupo={form.toggleGrupo} />
      </div>
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
      <p className="ayuda"><code>security:manage</code> concede todos los permisos. Para conceder acciones necesitas el permiso <code>roles:update</code>.</p>
    </form>
    {gestionRecursos.on && <CatalogoModal entity="recursos" token={token} onClose={gestionRecursos.close} />}
    {gestionOperaciones.on && <CatalogoModal entity="operaciones" token={token} onClose={gestionOperaciones.close} />}
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Rol</th><th>Acciones</th><th>Estado</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}><td>{row.nombre}{row.sistema && <span className="nuevo">SISTEMA</span>}{row.esSuperUsuario && <span className="nuevo">SUPERUSUARIO</span>}</td><td>{row.idAcciones.length}</td><td>{row.estado ? 'Activo' : 'Inactivo'}</td>
          {row.sistema ? <td className="row-actions"><em>Protegido</em></td> : <RowActions onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} />}</tr>)}
        {form.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay roles.</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
