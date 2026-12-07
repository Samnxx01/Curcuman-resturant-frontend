import type { RedSocial } from '../../domain/corporativo'
import { TextField } from '../ui/fields'

/** Redes sociales del pie de página: nombre y enlace (https://…) de cada una. */
export function RedesEditor({ redes, onChange }: { redes: RedSocial[]; onChange: (redes: RedSocial[]) => void }) {
  const cambiar = (indice: number, patch: Partial<RedSocial>) => onChange(redes.map((red, i) => i === indice ? { ...red, ...patch } : red))
  return <fieldset className="grupo"><legend>Redes sociales (pie de página)</legend>
    {redes.map((red, indice) => <div className="editor-fila" key={indice}>
      <TextField label="Red (Instagram)" maxLength={40} value={red.nombre} onChange={e => cambiar(indice, { nombre: e.target.value })} />
      <TextField label="Enlace" type="url" maxLength={300} placeholder="https://…" value={red.url} onChange={e => cambiar(indice, { url: e.target.value })} />
      <button type="button" className="danger" onClick={() => onChange(redes.filter((_red, i) => i !== indice))}>Quitar</button>
    </div>)}
    {redes.length < 10 && <button type="button" className="secondary" onClick={() => onChange([...redes, { nombre: '', url: '' }])}>Añadir red social</button>}
    <p className="ayuda">Aparecen como enlaces en el pie de página de toda la aplicación.</p>
  </fieldset>
}
