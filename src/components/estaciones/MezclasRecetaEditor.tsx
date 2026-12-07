import { textoCantidad } from '../../domain/inventario'
import type { Insumo, Mezcla, MezclaDeReceta, UnidadMedida } from '../../domain/inventario'
import { SelectField, TextField } from '../ui/fields'

type Props = { items: MezclaDeReceta[]; mezclas: Mezcla[]; unidades: UnidadMedida[]; onChange: (items: MezclaDeReceta[]) => void }
/** Mezclas que lleva un plato: cuál y cuántas porciones (máximo una). */
export function MezclasRecetaEditor({ items, mezclas, unidades, onChange }: Props) {
  const cambiar = (indice: number, patch: Partial<MezclaDeReceta>) => onChange(items.map((fila, i) => i === indice ? { ...fila, ...patch } : fila))
  return <fieldset className="grupo"><legend>Mezclas de la receta</legend>
    <p className="ayuda">Mezclas disponibles: selecciona una para incorporarla al plato.</p>
    <div className="actions">{mezclas.filter(mezcla => mezcla.estado).map(mezcla => {
      const seleccionada = items.some(item => item.idMezcla === mezcla.id)
      return <button type="button" className="secondary" key={mezcla.id} disabled={seleccionada}
        onClick={() => onChange([...items.filter(item => item.idMezcla !== ''), { idMezcla: mezcla.id, porciones: 1 }])}>
        {seleccionada ? '✓ ' : '+ '}{mezcla.nombre} · {textoCantidad(mezcla.rendimiento / mezcla.porciones, { idUnidad: mezcla.idUnidad } as Insumo, unidades)} por porción
      </button>
    })}</div>
    {items.map((fila, indice) => {
      const mezcla = mezclas.find(item => item.id === fila.idMezcla)
      return <div className="editor-fila" key={indice}>
        <SelectField label="Mezcla" value={fila.idMezcla} onChange={e => cambiar(indice, { idMezcla: e.target.value })}>
          <option value="">Selecciona…</option>
          {mezclas.filter(item => item.estado || item.id === fila.idMezcla).map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
        <TextField label="Porciones" type="number" min={0} max={1} step="any" value={fila.porciones} onChange={e => cambiar(indice, { porciones: Number(e.target.value) })} />
        <button type="button" className="danger" onClick={() => onChange(items.filter((_f, i) => i !== indice))}>Quitar</button>
        {mezcla && <p className={fila.porciones > 1 ? 'ayuda peligro' : 'ayuda'}>{fila.porciones > 1 ? 'Máximo 1 porción por plato.'
          : `En el plato van ${textoCantidad(fila.porciones * mezcla.rendimiento / mezcla.porciones, { idUnidad: mezcla.idUnidad } as Insumo, unidades)}.`}</p>}
      </div>
    })}
    {mezclas.length === 0 && <p className="ayuda">Aún no hay mezclas: créalas más abajo, en «Mezclas».</p>}
    <button type="button" className="secondary" disabled={mezclas.length === 0} onClick={() => onChange([...items, { idMezcla: '', porciones: 1 }])}>Añadir mezcla</button>
  </fieldset>
}
