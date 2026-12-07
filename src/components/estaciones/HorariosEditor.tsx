import { DIAS } from '../../domain/estaciones'
import type { Horario } from '../../domain/estaciones'

/** Franjas en las que la estación opera; vacío = siempre disponible. */
export function HorariosEditor({ valor, onChange }: { valor: Horario[]; onChange: (valor: Horario[]) => void }) {
  const cambiar = (indice: number, patch: Partial<Horario>) => onChange(valor.map((fila, i) => (i === indice ? { ...fila, ...patch } : fila)))
  return <fieldset className="editor"><legend>Horarios (sin franjas = siempre)</legend>
    {valor.map((fila, indice) => <div className="editor-fila" key={indice}>
      <select aria-label="Día" value={fila.dia} onChange={event => cambiar(indice, { dia: Number(event.target.value) })}>{DIAS.map((dia, i) => <option key={dia} value={i}>{dia}</option>)}</select>
      <input aria-label="Desde" type="time" value={fila.desde} onChange={event => cambiar(indice, { desde: event.target.value })} />
      <input aria-label="Hasta" type="time" value={fila.hasta} onChange={event => cambiar(indice, { hasta: event.target.value })} />
      <button type="button" className="danger" onClick={() => onChange(valor.filter((_, i) => i !== indice))}>Quitar</button>
    </div>)}
    <button type="button" className="secondary" onClick={() => onChange([...valor, { dia: 1, desde: '08:00', hasta: '18:00' }])}>Añadir franja</button>
  </fieldset>
}
