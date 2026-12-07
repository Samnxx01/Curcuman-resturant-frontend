import { imagenComoDataUrl } from '../../services/imagenes'
import { errorMessage } from '../../domain/errors'
import { useProductoForm } from '../../hooks/useGestionForms'
import { Preloader } from '../ui/Preloader'
import { cop } from '../../domain/format'
import { CheckField, Notice, SelectField, TextArea, TextField } from '../ui/fields'
import { AdicionalesEditor } from './AdicionalesEditor'
import { FormActions, RowActions } from './Actions'
import { Paginador } from '../ui/Paginador'
import { useToggle } from '../../hooks/useToggle'
import { disponibilidad, ingredientesDeReceta } from '../../domain/disponibilidad'
import { formatoCantidad } from '../../domain/inventario'
import { AyudaProductos } from './AyudaProductos'
import { VistaImagenUrl } from './VistaImagenUrl'

export function ProductosPanel({ token, onView }: { token: string; onView: (nuevaPestana: boolean) => void }) {
  const form = useProductoForm(token)
  const ayuda = useToggle()
  const { recetas, insumos, mezclas, unidades, existencias, error: errorInventario } = form.inventario
  const receta = recetas.find(row => row.id === form.draft.idReceta)
  const datos = receta && disponibilidad(ingredientesDeReceta(receta, mezclas), insumos, unidades, existencias)
  return <div className="panel-grid">
    {ayuda.on && <AyudaProductos onClose={ayuda.close} />}
    <form onSubmit={form.submit} className="card">
      <div className="actions"><h3>{form.draft.id ? 'Editar producto' : 'Nuevo producto'}</h3>
        <button type="button" className="mas" aria-label="Ayuda sobre productos e insumos" title="Ayuda: cómo funciona" onClick={ayuda.open}>?</button></div>
      <SelectField label="Categoría (opcional)" value={form.draft.idCategoria} onChange={e => form.set({ idCategoria: e.target.value })}>
        <option value="">Sin categoría</option>
        {form.opcionesCategoria.map(row => <option key={row.id} value={row.id}>{row.nombre}</option>)}
      </SelectField>
      {!form.draft.idCategoria && <p className="ayuda">Sin categoría no aparece en la carta pública; sí puedes usarlo en el menú del día.</p>}
      <TextField label="Stock disponible a la carta (porciones)" type="number" min={0} max={1000000} step={1} placeholder="Sin límite" value={form.draft.stock} onChange={e => form.set({ stock: e.target.value })} />
      <p className="ayuda">Compartido entre modalidades. Vacío: sin límite; 0: agotado. El menú del día tiene su propio cupo por opción.</p>
      <TextField label="Nombre" value={form.draft.nombre} onChange={e => form.set({ nombre: e.target.value })} maxLength={150} required />
      <TextArea label="Descripción" rows={3} maxLength={500} value={form.draft.descripcion} onChange={e => form.set({ descripcion: e.target.value })} />
      <TextField label="Precio (centavos)" type="number" min={0} step={1} value={form.draft.precio} onChange={e => form.set({ precio: e.target.value })} required />
      {form.draft.precio !== '' && Number.isFinite(Number(form.draft.precio)) && <p className="ayuda">Equivale a <strong>{cop(Number(form.draft.precio))}</strong> (100 centavos = $1).</p>}
      <p className="ayuda">El orden se asigna automaticamente al crear y se conserva al editar.</p>
      {form.draft.imagen.startsWith('data:')
        ? <p className="ayuda"><img src={form.draft.imagen} alt="" width={64} height={64} style={{ objectFit: 'cover', borderRadius: 8, verticalAlign: 'middle', marginRight: 8 }} />Imagen subida. <button type="button" className="peligro" onClick={() => form.set({ imagen: '' })}>Quitar imagen</button></p>
        : <TextField label="URL de imagen (opcional)" maxLength={500} placeholder="https://…" value={form.draft.imagen} onChange={e => form.set({ imagen: e.target.value })} />}
      {form.draft.imagen && !form.draft.imagen.startsWith('data:') && <VistaImagenUrl key={form.draft.imagen} url={form.draft.imagen} />}
      <label>{form.draft.imagen ? 'Reemplazar imagen' : 'O sube una imagen'}
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={e => { const archivo = e.target.files?.[0]; e.target.value = ''; if (archivo) imagenComoDataUrl(archivo).then(imagen => form.set({ imagen }), cause => form.setError(errorMessage(cause))) }} />
      </label>
      <AdicionalesEditor items={form.draft.adicionales} insumos={insumos} unidades={unidades} onChange={adicionales => form.set({ adicionales })} />
      <SelectField label="Receta (opcional)" value={form.draft.idReceta} onChange={e => form.set({ idReceta: e.target.value })}>
        <option value="">Sin receta</option>
        {form.draft.idReceta && !receta && <option value={form.draft.idReceta}>Receta actual</option>}
        {recetas.filter(row => row.estado || row.id === form.draft.idReceta).map(row => <option key={row.id} value={row.id}>{row.nombre}</option>)}
      </SelectField>
      {datos && <p className="ayuda">Costo de 1 plato: <strong>{cop(datos.costo)}</strong>{datos.sinCosto.length > 0 && <span className="peligro"> (incompleto)</span>} · hoy te alcanza para <strong>{formatoCantidad(datos.platos)} {datos.platos === 1 ? 'plato' : 'platos'}</strong>.</p>}
      {!form.draft.idReceta && <p className="ayuda">Sin receta no descuenta inventario. Las recetas se crean en Inventario → Recetas.</p>}
      {errorInventario && <p className="ayuda">No se pudo cargar el inventario: {errorInventario}</p>}
      <CheckField label="Etiqueta NEW" checked={form.draft.nuevo} onChange={e => form.set({ nuevo: e.target.checked })} />
      <CheckField label="Visible en la carta" checked={form.draft.estado} onChange={e => form.set({ estado: e.target.checked })} />
      <FormActions editing={Boolean(form.draft.id)} onCancel={form.cancel} />
    </form>
    <div>
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <table className="tabla"><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th /></tr></thead><tbody>
        {form.visibles.map(row => <tr key={row.id}>
          <td>{row.nombre}{row.nuevo && <span className="nuevo">NEW</span>}{!row.estado && <em> (oculto)</em>}</td>
          <td>{row.idCategoria ? form.nombreCategoria(row.idCategoria) : 'Sin categoría'}</td><td>{cop(row.precio)}</td>
          <RowActions onView={onView} onEdit={() => form.edit(row)} onRemove={() => void form.remove(row)} /></tr>)}
        {form.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
        {!form.loading && form.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay productos.</td></tr>}
      </tbody></table>
      <Paginador {...form.paginacion} />
    </div>
  </div>
}
