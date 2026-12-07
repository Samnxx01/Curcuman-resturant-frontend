import { compatibles, formatoCantidad, porcionMaxima, unidadDe, unidadPesoFija } from '../../domain/inventario'
import type { IngredienteReceta, Insumo, UnidadMedida } from '../../domain/inventario'
import { SelectField, TextField } from '../ui/fields'

/** Editor de los ingredientes de un plato: insumo, cantidad por unidad vendida y su unidad (convertible a la del insumo). */
export function IngredientesEditor({ items, insumos, unidades, onChange, titulo = 'Ingredientes por unidad vendida', limitarPorcion = true }: { titulo?: string; /** Una mezcla no puede pasar de una porción (no aplica al armar otra mezcla). */ limitarPorcion?: boolean; items: IngredienteReceta[]; insumos: Insumo[]; unidades: UnidadMedida[]; onChange: (items: IngredienteReceta[]) => void }) {
  const insumo = (id: string) => insumos.find(item => item.id === id)
  const cambiarFila = (indice: number, patch: Partial<IngredienteReceta>) => onChange(items.map((fila, i) => i === indice ? { ...fila, ...patch } : fila))
  return <fieldset className="grupo"><legend>{titulo}</legend>
    {items.map((fila, indice) => <div className="editor-fila" key={indice}>
      <SelectField label="Insumo" value={fila.idInsumo} onChange={e => cambiarFila(indice, { idInsumo: e.target.value, idUnidad: unidadPesoFija(insumo(e.target.value), unidades)?.id ?? null })}>
        <option value="">Selecciona…</option>
        {[false, true].map(esMezcla => <optgroup key={String(esMezcla)} label={esMezcla ? 'Mezclas preparadas' : 'Insumos'}>
          {insumos.filter(item => Boolean(item.mezcla) === esMezcla && (item.estado || item.id === fila.idInsumo)).map(item => <option key={item.id} value={item.id}>{item.nombre} ({unidadDe(item, unidades)})</option>)}
        </optgroup>)}</SelectField>
      <TextField label="Cantidad" type="number" min={0} step="any" value={fila.cantidad} onChange={e => cambiarFila(indice, { cantidad: Number(e.target.value) })} />
      <SelectField label="Unidad" value={fila.idUnidad ?? insumo(fila.idInsumo)?.idUnidad ?? ''} onChange={e => cambiarFila(indice, { idUnidad: e.target.value || null })} disabled={!insumo(fila.idInsumo)?.idUnidad}>
        {compatibles(insumo(fila.idInsumo), unidades).map(item => <option key={item.id} value={item.id}>{item.abreviatura}</option>)}
        {!insumo(fila.idInsumo)?.idUnidad && <option value="">{unidadDe(insumo(fila.idInsumo), unidades) || '—'}</option>}</SelectField>
      <button type="button" className="danger" onClick={() => onChange(items.filter((_f, i) => i !== indice))}>Quitar</button>
      {limitarPorcion && (() => {
        const maximo = porcionMaxima(insumo(fila.idInsumo), fila.idUnidad, unidades)
        return maximo && <p className={fila.cantidad > maximo.cantidad + 1e-9 ? 'ayuda peligro' : 'ayuda'}>Es una mezcla: máximo una porción, {formatoCantidad(maximo.cantidad)} {maximo.abreviatura}.</p>
      })()}
    </div>)}
    <button type="button" className="secondary" onClick={() => onChange([...items, { idInsumo: '', cantidad: 1 }])}>Añadir ingrediente</button>
  </fieldset>
}
