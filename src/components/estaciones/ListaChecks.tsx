/** Selección múltiple con casillas para listas de referencias (personas, roles, categorías…). */
export function ListaChecks({ label, opciones, valor, onChange }: { label: string; opciones: { id: string; etiqueta: string }[]; valor: string[]; onChange: (valor: string[]) => void }) {
  return <fieldset className="lista-checks"><legend>{label}</legend>
    {opciones.length === 0 && <small className="ayuda">Sin opciones disponibles.</small>}
    <div className="checks">{opciones.map(opcion => <label key={opcion.id} className="check">
      <input type="checkbox" checked={valor.includes(opcion.id)} onChange={event => onChange(event.target.checked ? [...valor, opcion.id] : valor.filter(id => id !== opcion.id))} /> {opcion.etiqueta}</label>)}</div>
  </fieldset>
}
