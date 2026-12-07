import type { AlertaConfig } from '../../domain/estaciones'
import type { User } from '../../domain/models'
import { ListaChecks } from './ListaChecks'

/** Alertas por tiempo: umbral (% del tiempo máximo o segundos), canal, destinatarios y escalamiento. */
export function AlertasEditor({ valor, usuarios, onChange }: { valor: AlertaConfig[]; usuarios: User[]; onChange: (valor: AlertaConfig[]) => void }) {
  const cambiar = (indice: number, patch: Partial<AlertaConfig>) => onChange(valor.map((fila, i) => (i === indice ? { ...fila, ...patch } : fila)))
  const personas = usuarios.map(usuario => ({ id: usuario.id, etiqueta: usuario.name }))
  return <fieldset className="editor"><legend>Alertas</legend>
    {valor.map((fila, indice) => <div className="editor-bloque" key={indice}>
      <div className="editor-fila">
        <label>Umbral %<input type="number" min={1} value={fila.umbralPct ?? ''} onChange={event => cambiar(indice, { umbralPct: event.target.value ? Number(event.target.value) : undefined })} /></label>
        <label>o segundos<input type="number" min={1} value={fila.segundos ?? ''} onChange={event => cambiar(indice, { segundos: event.target.value ? Number(event.target.value) : undefined })} /></label>
        <label>Canal<input value={fila.canal} maxLength={30} onChange={event => cambiar(indice, { canal: event.target.value })} /></label>
        <label>Escalar tras (s)<input type="number" min={0} value={fila.tras} onChange={event => cambiar(indice, { tras: Number(event.target.value) })} /></label>
        <button type="button" className="danger" onClick={() => onChange(valor.filter((_, i) => i !== indice))}>Quitar</button>
      </div>
      <ListaChecks label="Destinatarios" opciones={personas} valor={fila.destinatarios} onChange={destinatarios => cambiar(indice, { destinatarios })} />
      <ListaChecks label="Escalar a" opciones={personas} valor={fila.escalarA} onChange={escalarA => cambiar(indice, { escalarA })} />
    </div>)}
    <button type="button" className="secondary" onClick={() => onChange([...valor, { umbralPct: 80, canal: 'pantalla', destinatarios: [], escalarA: [], tras: 0 }])}>Añadir alerta</button>
  </fieldset>
}
