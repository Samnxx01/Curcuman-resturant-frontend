import { useState } from 'react'
import type { FormEvent } from 'react'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { usePreparacion } from '../../hooks/usePreparacion'
import type { Estacion, Sucursal } from '../../domain/estaciones'
import { formatoCantidad, lugarBodega, lugarEstacion, textoCantidad } from '../../domain/inventario'
import type { Bodega, Existencia, Insumo, UnidadMedida } from '../../domain/inventario'
import { costoDeMezcla, filasMezcla } from '../../domain/mezcla'
import { cop } from '../../domain/format'
import { Modal } from '../ui/Modal'
import { Notice, SelectField, TextField } from '../ui/fields'
import { BotonAyudaMezclas } from './BotonAyudaMezclas'

type Props = { token: string; mezcla: Insumo; insumos: Insumo[]; unidades: UnidadMedida[]; existencias: Existencia[]; bodegas: Bodega[]; sucursales: Sucursal[]; onClose: () => void }
/** Produce la mezcla: muestra lo que sale del lugar elegido y lo que entra, antes de confirmarlo. */
export function PrepararMezclaModal({ token, mezcla, insumos, unidades, existencias, bodegas, sucursales, onClose }: Props) {
  const estaciones = useEstacionesCrud<Estacion>('estaciones', token).rows
  const preparacion = usePreparacion(token)
  const [sucursal, setSucursal] = useState('')
  const [lugar, setLugar] = useState('')
  const [tandas, setTandas] = useState('1')
  const actual = sucursal || sucursales[0]?.id || ''
  const veces = Number(tandas) > 0 ? Number(tandas) : 0
  // Solo cuenta el stock del lugar elegido: es de donde salen los insumos y su costo.
  const delLugar = existencias.filter(fila => fila.idSucursal === actual && (lugar.startsWith('b:') ? fila.idBodega === lugar.slice(2) : fila.idEstacion === lugar.slice(2)))
  const filas = lugar ? filasMezcla(mezcla.mezcla?.componentes ?? [], insumos, unidades, delLugar, veces) : []
  const falta = filas.filter(fila => fila.disponible + 1e-9 < fila.cantidad)
  const costo = costoDeMezcla(filas)
  const entra = (mezcla.mezcla?.rendimiento ?? 0) * veces
  const porciones = (mezcla.mezcla?.unidades ?? 0) * veces

  async function enviar(event: FormEvent) {
    event.preventDefault()
    if (await preparacion.preparar(mezcla.id, actual, lugar, Number(tandas))) onClose()
  }

  return <Modal title={`Preparar ${mezcla.nombre}`} onClose={onClose} actions={<BotonAyudaMezclas />}>
    <form onSubmit={enviar} className="card">
      <SelectField label="Sucursal" value={actual} onChange={e => { setSucursal(e.target.value); setLugar('') }}>
        {sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
      <SelectField label="Dónde se prepara" required value={lugar} onChange={e => setLugar(e.target.value)}>
        <option value="">Selecciona…</option>
        <optgroup label="Bodegas">{bodegas.filter(item => item.idSucursal === actual && item.estado).map(item => <option key={item.id} value={lugarBodega(item.id)}>{item.nombre}</option>)}</optgroup>
        <optgroup label="Estaciones">{estaciones.filter(item => item.idSucursal === actual).map(item => <option key={item.id} value={lugarEstacion(item.id)}>{item.nombre}</option>)}</optgroup>
      </SelectField>
      <TextField label="Tandas" type="number" min={0} step="any" required value={tandas} onChange={e => setTandas(e.target.value)} />
      {filas.length > 0 && <table className="tabla"><thead><tr><th>Sale</th><th>Cantidad</th><th>Disponible aquí</th><th>Costo</th></tr></thead><tbody>
        {filas.map(fila => <tr key={fila.idInsumo}><td>{fila.nombre}</td><td>{fila.cantidadTexto}</td>
          <td className={fila.disponible + 1e-9 < fila.cantidad ? 'peligro' : undefined}>{fila.disponibleTexto}</td>
          <td>{fila.costo === null ? 'Sin costo' : cop(fila.costo)}</td></tr>)}
      </tbody></table>}
      {lugar && veces > 0 && <p className="ayuda">Entra <strong>{textoCantidad(entra, mezcla, unidades)}</strong> de {mezcla.nombre} ({formatoCantidad(porciones)} {porciones === 1 ? 'unidad' : 'unidades'}) con un costo de <strong>{cop(costo.total)}</strong>.</p>}
      {falta.length > 0 && <p className="ayuda peligro">No alcanza: {falta.map(fila => fila.nombre).join(', ')}. Registra una entrada o un traspaso a este lugar.</p>}
      {falta.length === 0 && costo.sinCosto.length > 0 && <p className="ayuda peligro">Sin precio de compra en {costo.sinCosto.join(', ')}: la mezcla quedará con el costo incompleto.</p>}
      {preparacion.error && <Notice kind="error">{preparacion.error}</Notice>}
      <div className="actions"><button className="primary" type="submit" disabled={!lugar || veces === 0 || falta.length > 0 || preparacion.enviando}>Preparar</button>
        <button type="button" className="secondary" onClick={onClose}>Cancelar</button></div>
    </form>
  </Modal>
}
