import { useState } from 'react'
import type { FormEvent } from 'react'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import type { EstadoFlujo, Sucursal } from '../../domain/estaciones'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = (idSucursal: string) => ({ id: null as string | null, idSucursal, clave: '', etiqueta: '', color: '#6b7280', orden: null as number | null, esInicial: false, esFinal: false, esRechazo: false, bloqueaDespacho: false, estado: true })
/** Estados del flujo de una sucursal con sus banderas semánticas (inicial, final, rechazo, bloquea despacho). */
export function EstadosEditor({ token, sucursales }: { token: string; sucursales: Sucursal[] }) {
  const crud = useEstacionesCrud<EstadoFlujo>('estadosflujo', token)
  const [sucursal, setSucursal] = useState('')
  const actual = sucursal || sucursales[0]?.id || ''
  const [draft, setDraft] = useState(() => vacio(''))
  const filas = crud.rows.filter(fila => fila.idSucursal === actual)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, orden, ...resto } = draft
    void orden
    if (await crud.save(id, { ...resto, idSucursal: actual })) setDraft(vacio(actual))
  }
  return <div className="panel-grid">
    <form className="card" onSubmit={enviar}>
      <h3>{draft.id ? 'Editar estado' : 'Nuevo estado'}</h3>
      <SelectField label="Sucursal" value={actual} onChange={event => { setSucursal(event.target.value); setDraft(vacio(event.target.value)) }}>
        {sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
      <TextField label="Clave (minúsculas y _)" value={draft.clave} maxLength={50} pattern="[a-z][a-z0-9_]*" required disabled={Boolean(draft.id)} onChange={event => set({ clave: event.target.value })} />
      <TextField label="Etiqueta" value={draft.etiqueta} maxLength={100} required onChange={event => set({ etiqueta: event.target.value })} />
      <TextField label="Color" type="color" value={draft.color} onChange={event => set({ color: event.target.value })} />
      <p className="ayuda">El orden lo asigna el servidor automaticamente al crear.</p>
      <CheckField label="Estado inicial" checked={draft.esInicial} onChange={event => set({ esInicial: event.target.checked })} />
      <CheckField label="Estado final" checked={draft.esFinal} onChange={event => set({ esFinal: event.target.checked })} />
      <CheckField label="Es rechazo" checked={draft.esRechazo} onChange={event => set({ esRechazo: event.target.checked })} />
      <CheckField label="Bloquea el despacho" checked={draft.bloqueaDespacho} onChange={event => set({ bloqueaDespacho: event.target.checked })} />
      <div className="actions"><button className="primary" type="submit" disabled={!actual}>Guardar</button>
        {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio(actual))}>Cancelar</button>}</div>
    </form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Orden</th><th>Estado</th><th>Banderas</th><th /></tr></thead><tbody>
        {filas.map(fila => <tr key={fila.id}><td>{fila.orden}</td><td><span className="chip" style={{ background: fila.color }}>{fila.etiqueta}</span> <small>{fila.clave}</small></td>
          <td>{[fila.esInicial && 'inicial', fila.esFinal && 'final', fila.esRechazo && 'rechazo', fila.bloqueaDespacho && 'bloquea despacho'].filter(Boolean).join(', ') || '—'}</td>
          <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, idSucursal: fila.idSucursal, clave: fila.clave, etiqueta: fila.etiqueta, color: fila.color, orden: fila.orden, esInicial: fila.esInicial, esFinal: fila.esFinal, esRechazo: fila.esRechazo, bloqueaDespacho: fila.bloqueaDespacho, estado: fila.estado })}>Editar</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.etiqueta}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
        {filas.length === 0 && <tr><td colSpan={4} className="vacio">Esta sucursal aún no tiene estados. Siembra la plantilla o crea el primero.</td></tr>}
      </tbody></table>
    </div>
  </div>
}
