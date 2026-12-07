import type { CambioDraft } from '../../domain/forms'
import { compatibles } from '../../domain/inventario'
import type { Insumo, UnidadMedida } from '../../domain/inventario'
import { cop } from '../../domain/format'
import { SelectField, TextField } from '../ui/fields'

export function CambiosMenuEditor({ items, incluidos, insumos, unidades, onChange }: {
  items: CambioDraft[]; incluidos: string[]; insumos: Insumo[]; unidades: UnidadMedida[]; onChange: (items: CambioDraft[]) => void
}) {
  const cambiar = (indice: number, patch: Partial<CambioDraft>) => onChange(items.map((item, i) => i === indice ? { ...item, ...patch } : item))
  return <fieldset className="grupo"><legend>Cambios de acompañamiento habilitados</legend>
    <p className="ayuda">Cada cambio permite reemplazar un acompañamiento incluido. Precio 0: gratis. Sin cambios configurados, el cliente conserva los acompañamientos originales.</p>
    {items.map((item, indice) => <div className="opcion" key={indice}>
      <SelectField label="Reemplazar" required value={item.idInsumoOrigen} onChange={e => cambiar(indice, { idInsumoOrigen: e.target.value })}>
        <option value="">Selecciona el acompañamiento incluido</option>
        {insumos.filter(insumo => incluidos.includes(insumo.id)).map(insumo => <option key={insumo.id} value={insumo.id}>{insumo.nombre}</option>)}
      </SelectField>
      <SelectField label="Por" required value={item.idInsumo} onChange={e => {
        const insumo = insumos.find(fila => fila.id === e.target.value)
        cambiar(indice, { idInsumo: e.target.value, idUnidad: insumo?.idUnidad ?? '' })
      }}><option value="">Selecciona el reemplazo</option>
        {insumos.filter(insumo => (insumo.estado || insumo.id === item.idInsumo) && insumo.id !== item.idInsumoOrigen).map(insumo => <option key={insumo.id} value={insumo.id}>{insumo.nombre}{insumo.mezcla ? ' · Mezcla' : ''}</option>)}
      </SelectField>
      <div className="dos">
        <TextField label="Cantidad del reemplazo" required type="number" min={0.0001} step="any" value={item.cantidad} onChange={e => cambiar(indice, { cantidad: e.target.value })} />
        <SelectField label="Unidad" required value={item.idUnidad} onChange={e => cambiar(indice, { idUnidad: e.target.value })}>
          <option value="">Selecciona</option>{compatibles(insumos.find(insumo => insumo.id === item.idInsumo), unidades).map(unidad => <option key={unidad.id} value={unidad.id}>{unidad.abreviatura}</option>)}
        </SelectField>
      </div>
      <TextField label="Recargo del cambio (centavos)" required type="number" min={0} max={10000000000} step={1} value={item.precio} onChange={e => cambiar(indice, { precio: e.target.value })} />
      {item.precio.trim() !== '' && Number.isFinite(Number(item.precio)) && <p className="ayuda">{Number(item.precio) === 0 ? 'Cambio sin costo' : `Recargo: ${cop(Number(item.precio))}`}</p>}
      <button type="button" className="danger" onClick={() => onChange(items.filter((_, i) => i !== indice))}>Deshabilitar este cambio</button>
    </div>)}
    {incluidos.length === 0 && <p className="ayuda">Marca primero los acompañamientos incluidos arriba.</p>}
    <button type="button" className="secondary" disabled={incluidos.length === 0 || items.length >= 20}
      onClick={() => onChange([...items, { idInsumoOrigen: incluidos[0], idInsumo: '', cantidad: '1', idUnidad: '', precio: '0' }])}>+ Habilitar cambio</button>
  </fieldset>
}
