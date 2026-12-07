import { useState } from 'react'
import type { FormEvent } from 'react'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import { useMovimientoInventario } from '../../hooks/useMovimientoInventario'
import type { Estacion, Sucursal } from '../../domain/estaciones'
import { conUnidadDePeso, unidadPesoFija, costoPromedio, entradaBorrador, textoCantidad, textoCostoPorMedida, textoUnidades, proveedoresDeBodega, tiposManuales, bajoMinimo, unidadDe, compatibles, lugarBodega, lugarEstacion, nombreDeLugar, textoPeso } from '../../domain/inventario'
import type { Bodega, Existencia, Proveedor, Insumo, TipoMovimiento, UnidadMedida } from '../../domain/inventario'
import { usePersistedToggle } from '../../hooks/useToggle'
import { TiposMovimientoModal } from './TiposMovimientoModal'
import { cop } from '../../domain/format'
import { Notice, SelectField, SelectWithAction, TextField } from '../ui/fields'

/** Existencias por insumo y lugar (bodega o estación) y registro de entradas, mermas, ajustes y traspasos. */
export function ExistenciasSection({ token, sucursales }: { token: string; sucursales: Sucursal[] }) {
  const existencias = useInventarioCrud<Existencia>('existencias', token)
  const insumos = useInventarioCrud<Insumo>('insumos', token).rows
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const estaciones = useEstacionesCrud<Estacion>('estaciones', token).rows
  const bodegas = useInventarioCrud<Bodega>('bodegas', token).rows
  const proveedores = useInventarioCrud<Proveedor>('proveedores', token).rows
  const tipos = useInventarioCrud<TipoMovimiento>('tiposmovimiento', token).rows
  const gestionTipos = usePersistedToggle('modal:tiposmovimiento')
  const [sucursal, setSucursal] = useState('')
  const actual = sucursal || sucursales[0]?.id || ''
  const movimiento = useMovimientoInventario(token, actual, insumos, existencias.rows, unidades, tipos)
  const { draft, set, naturaleza } = movimiento
  const lugares = estaciones.filter(item => item.idSucursal === actual)
  const filas = existencias.rows.filter(fila => fila.idSucursal === actual)
  const paginacion = usePaginacion(filas)
  const datosInsumo = (id: string) => insumos.find(item => item.id === id)
  const insumoElegido = datosInsumo(draft.idInsumo)
  const pesoFijo = unidadPesoFija(insumoElegido, unidades)
  const entrada = entradaBorrador(conUnidadDePeso(draft, insumoElegido, unidades), insumoElegido, unidades)
  // Peso total de la entrada en la unidad base, para convertirlo con las equivalencias.
  const unidadDelPeso = pesoFijo ?? unidades.find(item => item.id === draft.unidadPeso)
  const pesoDeEntrada = entrada && unidadDelPeso ? { valor: entrada.pesoTotal * unidadDelPeso.factor, idBase: unidadDelPeso.idBase ?? unidadDelPeso.id } : null
  function enviar(event: FormEvent) { event.preventDefault(); void movimiento.registrar() }
  // Solo bodegas parametrizadas (colección bodegas). El destino de un traspaso también admite estaciones, que es como el stock llega a la cocina.
  const bodegasOpciones = bodegas.filter(item => item.idSucursal === actual && item.estado).map(item => <option key={item.id} value={lugarBodega(item.id)}>{item.nombre}</option>)
  const origenOpciones = <><option value="">Selecciona…</option>{bodegasOpciones}</>
  const destinoOpciones = <><option value="">Selecciona…</option><optgroup label="Bodegas">{bodegasOpciones}</optgroup><optgroup label="Estaciones">{lugares.map(item => <option key={item.id} value={lugarEstacion(item.id)}>{item.nombre}</option>)}</optgroup></>
  return <div className="panel-grid">
    {gestionTipos.on && <TiposMovimientoModal token={token} onClose={gestionTipos.close} />}
    <form className="card" onSubmit={enviar}>
      <h3>Registrar movimiento</h3>
      <SelectField label="Sucursal" value={actual} onChange={e => { setSucursal(e.target.value); movimiento.reiniciar() }}>
        {sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
      <SelectWithAction label="Tipo" required value={draft.tipo} onChange={e => set({ tipo: e.target.value })}
        action={<button type="button" className="mas" aria-label="Gestionar tipos de movimiento" title="Gestionar tipos de movimiento" onClick={gestionTipos.open}>+</button>}>
        <option value="">Selecciona…</option>{tiposManuales(tipos).map(tipo => <option key={tipo.id} value={tipo.clave}>{tipo.etiqueta}</option>)}</SelectWithAction>
      <SelectField label="Insumo" value={draft.idInsumo} onChange={e => set({ idInsumo: e.target.value, unidad: '' })}>
        <option value="">Selecciona…</option>{insumos.filter(item => item.estado).map(item => <option key={item.id} value={item.id}>{item.nombre} ({unidadDe(item, unidades)})</option>)}</SelectField>
      <SelectField label={naturaleza === 'traspaso' ? 'Sale de la bodega' : 'Bodega'} required value={draft.origen} onChange={e => set({ origen: e.target.value, proveedor: '' })}>{origenOpciones}</SelectField>
      {naturaleza === 'traspaso' && <SelectField label="Llega a" required value={draft.destino} onChange={e => set({ destino: e.target.value })}>{destinoOpciones}</SelectField>}
      {insumoElegido && draft.origen && <p className={movimiento.disponible > 0 ? 'ayuda' : 'ayuda peligro'}>Disponible en esta bodega: <strong>{textoCantidad(movimiento.disponible, insumoElegido, unidades)}</strong>{movimiento.disponible <= 0 && naturaleza !== 'entrada' && ' · no hay stock para sacar'}</p>}
      <TextField label={naturaleza === 'entrada' ? 'Unidades que entran' : `${naturaleza === 'ajuste' ? 'Cantidad contada' : 'Cantidad'}${insumoElegido ? ` (en ${unidadDe(insumoElegido, unidades)})` : ''}`} type="number" min={0} step="any" value={draft.cantidad} onChange={e => set({ cantidad: e.target.value })} />
      {insumoElegido && naturaleza !== 'entrada' && <SelectField label="Unidad de la cantidad" value={draft.unidad || insumoElegido.idUnidad || ''} onChange={e => set({ unidad: e.target.value })}>
        {compatibles(insumoElegido, unidades).length === 0 ? <option value="">{unidadDe(insumoElegido, unidades)}</option>
          : compatibles(insumoElegido, unidades).map(item => <option key={item.id} value={item.id}>{item.abreviatura}</option>)}</SelectField>}
      {insumoElegido && naturaleza === 'entrada' && <>
        <TextField label={pesoFijo ? `Peso de cada unidad (en ${pesoFijo.abreviatura})` : 'Peso de cada unidad'} type="number" min={0} step="any" required value={draft.pesoUnitario} onChange={e => set({ pesoUnitario: e.target.value })} />
        {!pesoFijo && <SelectField label="Unidad del peso" required value={draft.unidadPeso} onChange={e => set({ unidadPeso: e.target.value })}>
          <option value="">Selecciona…</option>{unidades.filter(item => item.estado).map(item => <option key={item.id} value={item.id}>{item.nombre} ({item.abreviatura})</option>)}</SelectField>}
        <TextField label="Precio de cada unidad (centavos)" type="number" min={0} step={1} required value={draft.precio} onChange={e => set({ precio: e.target.value })} />
        {draft.precio.trim() !== '' && Number(draft.precio) >= 0 && <p className="ayuda">Cada unidad: <strong>{cop(Number(draft.precio))}</strong></p>}
        {entrada ? <p className="ayuda">Entran al inventario <strong>{textoCantidad(entrada.stock, insumoElegido, unidades)}</strong>
          {entrada.porContenido ? ' (unidades × peso de cada una)' : ' (se cuentan las unidades)'}{!entrada.porContenido && pesoDeEntrada && <>, peso total <strong>{textoPeso(pesoDeEntrada.valor, pesoDeEntrada.idBase, unidades)}</strong></>}
          {entrada.total !== null && <>. Pagas <strong>{cop(entrada.total)}</strong> (precio × unidades){entrada.costoPorStock !== null && <> · <strong>{textoCostoPorMedida(entrada.costoPorStock, insumoElegido, unidades)}</strong></>}</>}.</p>
          : <p className="ayuda">Ejemplo: 10 unidades de 500 g a $2.500 cada una son 5.000 g y $25.000.</p>}
      </>}
      {naturaleza === 'entrada' && <SelectField label="Proveedor" required value={draft.proveedor} onChange={e => set({ proveedor: e.target.value })}>
        <option value="">{draft.origen ? 'Selecciona…' : 'Elige primero la bodega'}</option>{proveedoresDeBodega(proveedores, bodegas, draft.origen).map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>}
      {naturaleza === 'entrada' && draft.origen && proveedoresDeBodega(proveedores, bodegas, draft.origen).length === 0 && <p className="ayuda peligro">Esta bodega no tiene proveedores activos. Asígnaselos en <strong>Bodegas</strong> para registrar la entrada.</p>}
      <TextField label="Motivo (opcional)" maxLength={300} value={draft.motivo} onChange={e => set({ motivo: e.target.value })} />
      {naturaleza === 'ajuste' && <p className="ayuda">El ajuste deja la existencia en la cantidad que contaste; la diferencia queda en el historial.</p>}
      {movimiento.error && <Notice kind="error">{movimiento.error}</Notice>}
      <div className="actions"><button className="primary" type="submit" disabled={!actual || movimiento.enviando}>Registrar</button></div>
    </form>
    <div>
      {existencias.error && <Notice kind="error">{existencias.error}</Notice>}
      <table className="tabla"><thead><tr><th>Insumo</th><th>Lugar</th><th>Existencia</th><th>Unidades disponibles</th><th>Peso total</th><th>Costo por unidad</th><th>Valor en stock</th><th /></tr></thead><tbody>
        {paginacion.items.map(fila => { const insumo = datosInsumo(fila.idInsumo); return <tr key={fila.id}>
          <td>{insumo?.nombre ?? '—'}</td><td>{nombreDeLugar(fila, estaciones, bodegas)}</td>
          <td>{textoCantidad(fila.cantidad, insumo, unidades)}</td><td>{textoUnidades(fila, unidades) || '—'}</td><td>{fila.peso ? textoPeso(fila.peso, fila.idUnidadPeso, unidades) : '—'}</td>
          <td>{costoPromedio(fila) === null ? '—' : <>{fila.unidades && fila.unidades > 0 ? <><strong>{cop((fila.valor ?? 0) / fila.unidades)}</strong><br /></> : null}{textoCostoPorMedida(costoPromedio(fila) ?? 0, insumo, unidades)}</>}</td><td>{fila.valor ? cop(fila.valor) : '—'}</td>
          <td>{fila.cantidad < 0 ? <strong className="peligro">Negativo</strong> : bajoMinimo(insumo, fila.cantidad) ? <strong className="peligro">Bajo el mínimo</strong> : ''}</td></tr> })}
        {existencias.loading && <tr><td colSpan={8}><Preloader /></td></tr>}
        {!existencias.loading && filas.length === 0 && <tr><td colSpan={8} className="vacio">Sin existencias. Registra una entrada para empezar.</td></tr>}
      </tbody></table>
      <Paginador {...paginacion} />
    </div>
  </div>
}
