import { useState } from 'react'
import type { FormEvent } from 'react'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import { disponibilidad, ingredientesDeReceta } from '../../domain/disponibilidad'
import { excesoDePorcion, formatoCantidad, ingredientesInvalidos, limpiarIngredientes } from '../../domain/inventario'
import type { Existencia, IngredienteReceta, MezclaDeReceta, Receta, UnidadMedida } from '../../domain/inventario'
import { useInsumos } from '../../hooks/useInsumos'
import { MezclasRecetaEditor } from './MezclasRecetaEditor'
import { cop } from '../../domain/format'
import type { Producto } from '../../domain/models'
import { IngredientesEditor } from './IngredientesEditor'
import { MezclasSection } from './MezclasSection'
import { ResumenDisponibilidad } from './ResumenDisponibilidad'
import type { Sucursal } from '../../domain/estaciones'
import { CheckField, Notice, SelectField, TextArea, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = () => ({ id: null as string | null, nombre: '', preparacion: '', objetivo: '', items: [] as IngredienteReceta[], mezclas: [] as MezclaDeReceta[], estado: true })
/** Recetas con nombre propio: ingredientes de un plato y para cuántos alcanza el stock. Los productos las eligen. */
export function RecetasSection({ token, productos, sucursales }: { token: string; productos: Producto[]; sucursales: Sucursal[] }) {
  const crud = useInventarioCrud<Receta>('recetas', token)
  const catalogo = useInsumos(token)
  const insumos = catalogo.rows
  const mezclas = catalogo.mezclas.rows
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const existencias = useInventarioCrud<Existencia>('existencias', token).rows
  const [draft, setDraft] = useState(vacio)
  const [sucursal, setSucursal] = useState('')
  const paginacion = usePaginacion(crud.rows)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  const stock = sucursal ? existencias.filter(fila => fila.idSucursal === sucursal) : existencias
  const objetivo = Math.max(0, Math.floor(Number(draft.objetivo) || 0))
  const usadaPor = (id: string) => productos.filter(item => item.idReceta === id).map(item => item.nombre)
  const editar = (fila: Receta) => setDraft({ id: fila.id, nombre: fila.nombre, preparacion: fila.preparacion, objetivo: fila.objetivo ? String(fila.objetivo) : '', items: fila.items.map(item => ({ ...item })), mezclas: (fila.mezclas ?? []).map(item => ({ ...item })), estado: fila.estado })

  async function enviar(event: FormEvent) {
    event.preventDefault()
    const problema = ingredientesInvalidos(draft.items) ?? excesoDePorcion(draft.items, insumos, unidades)
      ?? (draft.items.length + draft.mezclas.length === 0 ? 'La receta necesita al menos un ingrediente o una mezcla.' : null)
      ?? (draft.mezclas.some(item => !item.idMezcla || !(item.porciones > 0) || item.porciones > 1) ? 'Cada mezcla necesita su nombre y entre 0 y 1 porción.' : null)
      ?? (new Set(draft.mezclas.map(item => item.idMezcla)).size !== draft.mezclas.length ? 'Una mezcla no puede repetirse en la receta.' : null)
    if (problema) { crud.setError(problema); return }
    const cuerpo = { nombre: draft.nombre.trim(), preparacion: draft.preparacion, objetivo, items: limpiarIngredientes(draft.items), mezclas: draft.mezclas, estado: draft.estado }
    if (await crud.save(draft.id, cuerpo)) setDraft(vacio())
  }

  return <>
  <div className="panel-grid">
    <form className="card" onSubmit={enviar}>
      <h3>{draft.id ? 'Editar receta' : 'Nueva receta'}</h3>
      <TextField label="Nombre de la receta" maxLength={150} required placeholder="Arroz con pollo" value={draft.nombre} onChange={e => set({ nombre: e.target.value })} />
      <TextArea label="Cómo se prepara (opcional)" rows={3} maxLength={3000} value={draft.preparacion} onChange={e => set({ preparacion: e.target.value })} />
      {/* Las mezclas van en su propio bloque, no entre los insumos. */}
      <IngredientesEditor titulo="Ingredientes de 1 plato" items={draft.items} insumos={insumos.filter(item => !item.mezcla || draft.items.some(fila => fila.idInsumo === item.id))} unidades={unidades} onChange={items => set({ items })} />
      <MezclasRecetaEditor items={draft.mezclas} mezclas={mezclas} unidades={unidades} onChange={items => set({ mezclas: items })} />
      {(catalogo.error || catalogo.mezclas.error) && <Notice kind="error">No se pudo cargar el catálogo de insumos o mezclas: {catalogo.error || catalogo.mezclas.error}</Notice>}
      <TextField label="Quiero poder preparar (platos, opcional)" type="number" min={0} step={1} value={draft.objetivo} onChange={e => set({ objetivo: e.target.value })} />
      {sucursales.length > 1 && <SelectField label="Contar el stock de" value={sucursal} onChange={e => setSucursal(e.target.value)}>
        <option value="">Todas las sucursales</option>{sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>}
      <ResumenDisponibilidad datos={disponibilidad(ingredientesDeReceta(draft, mezclas), insumos, unidades, stock, objetivo)} objetivo={objetivo} />
      <p className="ayuda">Cuenta lo que hay en bodegas y estaciones. Es solo una consulta: no mueve inventario.</p>
      <CheckField label="Activa" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
      <div className="actions"><button className="primary" type="submit">Guardar</button>
        {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio())}>Cancelar</button>}</div>
    </form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Receta</th><th>Mezclas</th><th>Alcanza para</th><th>Costo 1 plato</th><th>Productos que la usan</th><th>Estado</th><th /></tr></thead><tbody>
        {paginacion.items.map(fila => {
          const datos = disponibilidad(ingredientesDeReceta(fila, mezclas), insumos, unidades, stock, fila.objetivo)
          return <tr key={fila.id}><td>{fila.nombre}</td>
            <td>{(fila.mezclas ?? []).map(item => `${mezclas.find(row => row.id === item.idMezcla)?.nombre ?? '?'} × ${formatoCantidad(item.porciones)}`).join(', ') || '—'}</td>
            <td className={fila.objetivo > datos.platos ? 'peligro' : undefined}>{formatoCantidad(datos.platos)}{fila.objetivo > 0 && ` de ${formatoCantidad(fila.objetivo)}`} platos</td>
            <td>{cop(datos.costo)}{datos.sinCosto.length > 0 && <span className="peligro"> (incompleto)</span>}</td>
            <td>{usadaPor(fila.id).join(', ') || 'Ninguno'}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
            <td className="row-actions"><button className="secondary" onClick={() => editar(fila)}>Editar</button>
              <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar la receta "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr> })}
        {crud.loading && <tr><td colSpan={7}><Preloader /></td></tr>}
        {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={7} className="vacio">Aún no hay recetas. Sin receta, un producto no descuenta inventario.</td></tr>}
      </tbody></table>
      <Paginador {...paginacion} />
    </div>
  </div>
  <MezclasSection token={token} sucursales={sucursales} />
  </>
}
