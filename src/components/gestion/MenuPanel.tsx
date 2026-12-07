import { useMenuForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { cop } from '../../domain/format'
import { adicionalesToDraft, opcionDesdeProducto } from '../../domain/forms'
import { AdicionalesEditor } from './AdicionalesEditor'
import { CambiosMenuEditor } from './CambiosMenuEditor'
import { FormActions, RowActions } from './Actions'
import { Paginador } from '../ui/Paginador'

/** Adicionales del producto con su precio extra, p. ej. «Papas (+$5.000)»; vacío si no tiene. */

export function MenuPanel({ token, onView }: { token: string; onView: (nuevaPestana: boolean) => void }) {
  const form = useMenuForm(token)
  return <div className="panel-grid">
    <form onSubmit={form.submit} className="card">
      <h3>{form.draft.id ? 'Editar menú del día' : 'Nuevo menú del día'}</h3>
      <TextField label="Fecha" type="date" value={form.draft.fecha} onChange={e => form.set({ fecha: e.target.value })} required />
      <TextField label="Nota" maxLength={500} placeholder="Todos los menú incluyen natilla" value={form.draft.nota} onChange={e => form.set({ nota: e.target.value })} />
      <CheckField label="Publicado" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      {form.draft.opciones.map((opcion, index) => <fieldset key={index} className="opcion">
        <legend>Opción {opcion.orden || index + 1}</legend>
        <SelectField label="Producto" required value={opcion.idProducto} onChange={e => form.setOpcion(index, opcionDesdeProducto(opcion, form.productos.find(item => item.id === e.target.value)))}>
          <option value="">Selecciona…</option>
          {form.productos.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
        {opcion.idProducto && form.productos.length > 0 && !form.productos.some(item => item.id === opcion.idProducto) && <p className="ayuda peligro">El producto de esta opción ya no existe o está oculto (por eso no sale su foto). Vuelve a elegirlo en «Producto» y guarda el menú.</p>}
        <TextField label="Stock disponible (porciones)" type="number" min={0} max={1000000} step={1} placeholder="Sin límite" value={opcion.stock} onChange={e => form.setOpcion(index, { stock: e.target.value })} />
        <p className="ayuda">Cupo de esta opción para la fecha del menú, compartido entre modalidades. Vacío: sin límite; 0: agotado. Independiente del stock a la carta.</p>
        <TextField label="Compuesto" maxLength={500} value={opcion.descripcion} onChange={e => form.setOpcion(index, { descripcion: e.target.value })} />
        <fieldset className="grupo"><legend>Acompañamientos (insumos del producto)</legend>
          {!opcion.idProducto && <p className="ayuda">Elige primero el producto.</p>}
          {opcion.idProducto && form.insumosDeReceta(opcion.idProducto).length === 0 && <p className="ayuda">Este producto no tiene receta (créala en Inventario → Recetas y elígela en Productos).</p>}
          {form.insumosDeReceta(opcion.idProducto).map(insumo => <CheckField key={insumo.id} label={insumo.nombre} checked={opcion.idsAcompanamiento.includes(insumo.id)}
            onChange={e => form.setOpcion(index, { idsAcompanamiento: e.target.checked ? [...opcion.idsAcompanamiento, insumo.id] : opcion.idsAcompanamiento.filter(id => id !== insumo.id), cambios: e.target.checked ? opcion.cambios : opcion.cambios.filter(cambio => cambio.idInsumoOrigen !== insumo.id) })} />)}
        </fieldset>
        <CambiosMenuEditor items={opcion.cambios} incluidos={opcion.idsAcompanamiento} insumos={form.insumos} unidades={form.unidades} onChange={cambios => form.setOpcion(index, { cambios })} />
        <div className="dos">
          <TextField label="Precio del menú (centavos)" type="number" min={0} step={1} required value={opcion.precio} onChange={e => form.setOpcion(index, { precio: e.target.value })} />
        </div>
        {opcion.precio !== '' && Number.isFinite(Number(opcion.precio)) && <p className="ayuda">Equivale a <strong>{cop(Number(opcion.precio))}</strong>.</p>}
        {opcion.idProducto && <>
          <p className="ayuda">Configura los adicionales de esta opción del menú. Se guardan con el menú y no modifican el producto.</p>
          <AdicionalesEditor items={opcion.adicionales ?? adicionalesToDraft(form.productos.find(item => item.id === opcion.idProducto)?.variantes ?? [])}
            insumos={form.insumos} unidades={form.unidades} onChange={adicionales => form.setOpcion(index, { adicionales })} />
        </>}
        {form.draft.opciones.length > 1 && <button type="button" className="danger" onClick={() => form.removeOpcion(index)}>Quitar opción</button>}
      </fieldset>)}
      <button type="button" className="secondary" onClick={form.addOpcion}>+ Agregar opción</button>
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
    </form>
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Fecha</th><th>Opciones</th><th>Estado</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}><td>{row.fecha}</td><td>{row.opciones.length}</td><td>{row.estado ? 'Publicado' : 'Borrador'}</td>
          <RowActions onView={onView} onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
        {form.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay menús del día.</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
