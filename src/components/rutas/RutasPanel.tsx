import { useRutaForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { dynamicRoutesEnabled } from '../../config'
import { COMPONENTE_NUEVO } from '../../domain/forms'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { FormActions, RowActions } from '../gestion/Actions'
import { Paginador } from '../ui/Paginador'
import { AyudaRutas } from './AyudaRutas'

/** Parametriza las rutas dinámicas: ruta + título + tipo de acceso + componente de pantalla. */
export function RutasPanel({ token, go, openTab }: { token: string; go: (path: string, vistaPrevia?: boolean) => void; openTab: (path: string) => void }) {
  const form = useRutaForm(token, go, openTab)
  return <div className="panel-grid">
    <form onSubmit={form.submit} className="card">
      <div className="label-row"><h3>{form.draft.id ? 'Editar ruta' : 'Nueva ruta'}</h3>
        <button type="button" className="mas" aria-label="Ayuda sobre rutas y navbar" title="Ayuda" onClick={form.ayuda.open}>?</button></div>
      {form.ayuda.on && <AyudaRutas onClose={form.ayuda.close} />}
      <SelectField label="Componente" value={form.draft.componente} onChange={e => form.set({ componente: e.target.value })} required>
        <option value="">Selecciona…</option>
        <optgroup label="Existentes">{form.componentes.existentes.map(nombre => <option key={nombre} value={nombre}>{nombre}</option>)}</optgroup>
        {form.componentes.pendientes.length > 0 && <optgroup label="Parametrizados, aún sin pantalla">
          {form.componentes.pendientes.map(nombre => <option key={nombre} value={nombre}>{nombre}</option>)}</optgroup>}
        <option value={COMPONENTE_NUEVO}>Otro (escribir el nombre)…</option>
      </SelectField>
      {form.draft.componente === COMPONENTE_NUEVO && <TextField label="Nombre del nuevo componente" placeholder="PedidosPage" maxLength={100}
        value={form.draft.componenteNuevo} onChange={e => form.set({ componenteNuevo: e.target.value })} required />}
      <TextField label="Ruta (path)" placeholder="/mi-ruta" maxLength={250} value={form.draft.path} onChange={e => form.set({ path: e.target.value })} required />
      <TextField label="Título (texto del menú)" maxLength={150} value={form.draft.titulo} onChange={e => form.set({ titulo: e.target.value })} required />
      <div className="field">
        <div className="label-row"><span>Tipos de acceso ({form.draft.idTiposAcceso.length})</span>
          <button type="button" className="mas" aria-expanded={form.nuevoTipo.abierto} aria-label="Agregar tipo de acceso" title="Agregar tipo de acceso" onClick={form.nuevoTipo.alternar}>+</button></div>
        {form.tipos.length === 0 && <p className="ayuda">Aún no hay tipos de acceso. Crea uno con el botón +.</p>}
        <div className="checks">{form.tipos.map(tipo => <CheckField key={tipo.id} label={tipo.nombre} checked={form.draft.idTiposAcceso.includes(tipo.id)} onChange={() => form.toggleTipo(tipo.id)} />)}</div>
      </div>
      {form.nuevoTipo.abierto && <div className="inline-card">
        {form.nuevoTipo.faltantes.length === 0 ? <p className="ayuda">Ya existen los tres tipos de acceso: pública, híbrida y privada.</p> : <>
          <SelectField label="Código" value={form.nuevoTipo.draft.codigo} onChange={e => form.nuevoTipo.elegirCodigo(e.target.value)}>
            <option value="">Selecciona…</option>
            {form.nuevoTipo.faltantes.map(item => <option key={item.codigo} value={item.codigo}>{item.nombre}</option>)}
          </SelectField>
          <TextField label="Nombre" maxLength={100} value={form.nuevoTipo.draft.nombre} onChange={e => form.nuevoTipo.setNombre(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void form.nuevoTipo.crear() } }} />
          <button type="button" className="secondary" onClick={() => void form.nuevoTipo.crear()}>Crear tipo de acceso</button></>}
      </div>}
      <CheckField label="Mostrar en el menú (navbar)" checked={form.draft.mostrarEnMenu} onChange={e => form.set({ mostrarEnMenu: e.target.checked })} />
      <p className="ayuda"><span className={`alcance ${form.alcance(form.draft.idTiposAcceso, form.draft.mostrarEnMenu).clase}`}>{form.alcance(form.draft.idTiposAcceso, form.draft.mostrarEnMenu).etiqueta}</span></p>
      <CheckField label="Activa" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      {!dynamicRoutesEnabled && <Notice kind="success">Las rutas están en modo estático: lo que guardes aquí no se aplica hasta activar <code>VITE_DYNAMIC_ROUTES=true</code>.</Notice>}
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
    </form>
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Componente</th><th>Ruta</th><th>Título</th><th>Acceso</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}><td>{row.componente}</td><td>{row.path}{!row.estado && <em> (inactiva)</em>}</td><td>{row.titulo}</td><td>{form.nombresTipos(row.idTiposAcceso)}<br /><span className={`alcance ${form.alcance(row.idTiposAcceso, row.mostrarEnMenu !== false).clase}`}>{form.alcance(row.idTiposAcceso, row.mostrarEnMenu !== false).etiqueta}</span></td>
          <RowActions onView={nueva => form.visualizar(row, nueva)} onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
        {form.loading && <tr><td colSpan={5}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={5} className="vacio">Sin rutas parametrizadas: se usan las rutas por defecto.</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
