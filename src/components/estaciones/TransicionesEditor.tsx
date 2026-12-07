import { useState } from 'react'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import type { EstadoFlujo, Sucursal, TransicionFlujo } from '../../domain/estaciones'
import { Notice, SelectField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

/** Matriz desde → hasta: marcar una celda crea la transición; el detalle permite modo, motivo y evidencia. */
export function TransicionesEditor({ token, sucursales }: { token: string; sucursales: Sucursal[] }) {
  const transiciones = useEstacionesCrud<TransicionFlujo>('transiciones', token)
  const estados = useEstacionesCrud<EstadoFlujo>('estadosflujo', token)
  const [elegida, setElegida] = useState('')
  const sucursal = elegida || sucursales[0]?.id || ''
  const filasEstados = estados.rows.filter(estado => estado.idSucursal === sucursal).sort((a, b) => a.orden - b.orden)
  const globales = transiciones.rows.filter(fila => fila.idSucursal === sucursal && !fila.idEstacion)
  const buscar = (desde: string, hasta: string) => globales.find(fila => fila.desde === desde && fila.hasta === hasta)
  const etiqueta = (id: string) => filasEstados.find(estado => estado.id === id)?.etiqueta ?? '?'
  async function alternar(desde: string, hasta: string) {
    const existente = buscar(desde, hasta)
    if (existente) { if (await confirmar('¿Quitar esta transición?', { titulo: 'Quitar transición', accion: 'Quitar' })) await transiciones.remove(existente.id) } else await transiciones.save(null, { idSucursal: sucursal, desde, hasta })
  }
  return <div>
    <SelectField label="Sucursal" value={sucursal} onChange={event => setElegida(event.target.value)}>{sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
    {(transiciones.error || estados.error) && <Notice kind="error">{transiciones.error || estados.error}</Notice>}
    <p className="ayuda">Sin transiciones definidas una estación permite pasar libremente entre sus estados.</p>
    <table className="tabla matriz"><thead><tr><th>Desde \ Hasta</th>{filasEstados.map(estado => <th key={estado.id}>{estado.etiqueta}</th>)}</tr></thead><tbody>
      {filasEstados.map(desde => <tr key={desde.id}><th>{desde.etiqueta}</th>{filasEstados.map(hasta => <td key={hasta.id}>
        {desde.id !== hasta.id && <input type="checkbox" aria-label={`${desde.etiqueta} a ${hasta.etiqueta}`} checked={Boolean(buscar(desde.id, hasta.id))} onChange={() => void alternar(desde.id, hasta.id)} />}</td>)}</tr>)}
    </tbody></table>
    <table className="tabla"><thead><tr><th>Transición</th><th>Modo</th><th>Motivo</th><th>Evidencia</th></tr></thead><tbody>
      {globales.map(fila => <tr key={fila.id}><td>{etiqueta(fila.desde)} → {etiqueta(fila.hasta)}</td>
        <td><select aria-label="Modo" value={fila.modo ?? 'manual'} onChange={event => void transiciones.save(fila.id, { modo: event.target.value })}>
          <option value="manual">Manual</option><option value="automatica">Automática</option></select></td>
        <td><input type="checkbox" aria-label="Requiere motivo" checked={fila.requiereMotivo} onChange={event => void transiciones.save(fila.id, { requiereMotivo: event.target.checked })} /></td>
        <td><input type="checkbox" aria-label="Requiere evidencia" checked={fila.requiereEvidencia} onChange={event => void transiciones.save(fila.id, { requiereEvidencia: event.target.checked })} /></td></tr>)}
      {globales.length === 0 && <tr><td colSpan={4} className="vacio">Sin transiciones definidas.</td></tr>}
    </tbody></table>
  </div>
}
