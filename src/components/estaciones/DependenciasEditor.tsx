import type { Dependencia, Estacion } from '../../domain/estaciones'

/** Estaciones que deben terminar (o empezar) antes de que esta pueda iniciar una orden del mismo pedido. */
export function DependenciasEditor({ valor, estaciones, onChange }: { valor: Dependencia[]; estaciones: Estacion[]; onChange: (valor: Dependencia[]) => void }) {
  const cambiar = (indice: number, patch: Partial<Dependencia>) => onChange(valor.map((fila, i) => (i === indice ? { ...fila, ...patch } : fila)))
  return <fieldset className="editor"><legend>Dependencias</legend>
    {valor.map((fila, indice) => <div className="editor-fila" key={indice}>
      <select aria-label="Estación" value={fila.idEstacion} onChange={event => cambiar(indice, { idEstacion: event.target.value })}>
        <option value="">Estación…</option>{estaciones.map(estacion => <option key={estacion.id} value={estacion.id}>{estacion.nombre}</option>)}</select>
      <select aria-label="Tipo" value={fila.tipo} onChange={event => cambiar(indice, { tipo: event.target.value as Dependencia['tipo'] })}>
        <option value="finalizacion">Debe finalizar</option><option value="inicio">Debe haber iniciado</option></select>
      <button type="button" className="danger" onClick={() => onChange(valor.filter((_, i) => i !== indice))}>Quitar</button>
    </div>)}
    <button type="button" className="secondary" onClick={() => onChange([...valor, { idEstacion: '', tipo: 'finalizacion' }])}>Añadir dependencia</button>
  </fieldset>
}
