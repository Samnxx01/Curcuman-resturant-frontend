import { adicionalVacio } from '../../domain/forms'
import type { AdicionalDraft } from '../../domain/forms'
import { cop } from '../../domain/format'
import { compatibles, formatoCantidad, porcionMaxima, unidadDe } from '../../domain/inventario'
import type { Insumo, UnidadMedida } from '../../domain/inventario'
import { CheckField, SelectField, TextField } from '../ui/fields'

/**
 * Adicionales del plato armados desde los insumos parametrizados: se marca el insumo y se indica cuánto descuenta del inventario
 * al pedirlo (en la unidad que quieras) y el precio extra en centavos, que se estipula aquí.
 */
export function AdicionalesEditor({ items, insumos, unidades, onChange }: { items: AdicionalDraft[]; insumos: Insumo[]; unidades: UnidadMedida[]; onChange: (items: AdicionalDraft[]) => void }) {
  const cambiar = (idInsumo: string, patch: Partial<AdicionalDraft>) => onChange(items.map(fila => fila.idInsumo === idInsumo ? { ...fila, ...patch } : fila))
  const disponibles = insumos.filter(item => item.estado || items.some(fila => fila.idInsumo === item.id))
  return <fieldset className="grupo"><legend>Adiciones y precios de venta</legend>
    <p className="ayuda">Marca un insumo o una mezcla para ofrecerlo como adición. Define cuánto lleva y su precio extra por cada plato vendido. Pulsa Guardar al terminar.</p>
    {items.length > 0 && <div className="opcion"><strong>Adiciones configuradas</strong>
      <ul>{items.map(item => <li key={item.idInsumo}>{insumos.find(insumo => insumo.id === item.idInsumo)?.nombre ?? 'Insumo no disponible'}: {item.precio.trim() !== '' && Number.isFinite(Number(item.precio)) ? cop(Number(item.precio)) : 'Precio pendiente'}</li>)}</ul>
    </div>}
    {disponibles.length === 0 && <p className="ayuda">Aún no hay insumos parametrizados. Créalos en Inventario → Insumos.</p>}
    {disponibles.map(insumo => {
      const fila = items.find(item => item.idInsumo === insumo.id)
      const opciones = compatibles(insumo, unidades)
      const maximo = fila ? porcionMaxima(insumo, fila.idUnidad, unidades) : null
      return <div key={insumo.id} className="opcion">
        <CheckField label={`${insumo.nombre}${insumo.mezcla ? ' · Mezcla' : ''} (${unidadDe(insumo, unidades)})`} checked={Boolean(fila)}
          onChange={e => onChange(e.target.checked ? [...items, adicionalVacio(insumo.id, insumo.idUnidad ?? '')] : items.filter(item => item.idInsumo !== insumo.id))} />
        {fila && <div className="editor-fila">
          <TextField label="Cantidad por adición" type="number" min={0.0001} step="any" required value={fila.cantidad} onChange={e => cambiar(insumo.id, { cantidad: e.target.value })} />
          <SelectField label="Unidad" value={fila.idUnidad} onChange={e => cambiar(insumo.id, { idUnidad: e.target.value })}>
            {opciones.map(item => <option key={item.id} value={item.id}>{item.abreviatura}</option>)}</SelectField>
          <TextField label="Precio de venta de la adición (centavos)" type="number" min={0} step={1} required value={fila.precio} onChange={e => cambiar(insumo.id, { precio: e.target.value })} />
          <p className="ayuda">Ejemplo: 500000 centavos = {cop(500000)}. Escribe 0 si no tiene costo extra.</p>
          {maximo && <p className={Number(fila.cantidad) > maximo.cantidad + 1e-9 ? 'ayuda peligro' : 'ayuda'}>Es una mezcla: máximo una porción, {formatoCantidad(maximo.cantidad)} {maximo.abreviatura}.</p>}
          <p className="ayuda">{Number.isFinite(Number(fila.precio)) && fila.precio !== '' ? (Number(fila.precio) ? <>Se cobra <strong>+{cop(Number(fila.precio))}</strong></> : 'Sin costo adicional') : ''}</p>
        </div>}
      </div>
    })}
  </fieldset>
}
