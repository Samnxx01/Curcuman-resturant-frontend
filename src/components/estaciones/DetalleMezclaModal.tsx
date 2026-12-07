import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import type { Estacion } from '../../domain/estaciones'
import { formatoCantidad, nombreDeLugar, textoCantidad, textoCostoPorMedida, textoUnidades } from '../../domain/inventario'
import type { Bodega, Existencia, Insumo, MovimientoInventario, TipoMovimiento, UnidadMedida } from '../../domain/inventario'
import { composicion, costoDeMezcla, filasMezcla } from '../../domain/mezcla'
import { cop } from '../../domain/format'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { Notice } from '../ui/fields'
import { SimuladorMezcla } from './SimuladorMezcla'

type Props = { token: string; mezcla: Insumo; insumos: Insumo[]; unidades: UnidadMedida[]; existencias: Existencia[]; bodegas: Bodega[]; onClose: () => void }
/** Consulta de una mezcla: fórmula con sus costos, simulación por porciones, dónde hay stock y las veces que se preparó. No cambia nada. */
export function DetalleMezclaModal({ token, mezcla, insumos, unidades, existencias, bodegas, onClose }: Props) {
  const estaciones = useEstacionesCrud<Estacion>('estaciones', token).rows
  const movimientos = useInventarioCrud<MovimientoInventario>('movimientosinventario', token, { maxPaginas: 5 })
  const tipos = useInventarioCrud<TipoMovimiento>('tiposmovimiento', token).rows
  const items = mezcla.mezcla?.componentes ?? []
  const rendimiento = mezcla.mezcla?.rendimiento ?? 0
  const porciones = mezcla.mezcla?.unidades || 1
  const filas = filasMezcla(items, insumos, unidades, existencias)
  const costo = costoDeMezcla(filas)
  const enStock = existencias.filter(fila => fila.idInsumo === mezcla.id && fila.cantidad > 0)
  // Cada preparación deja una entrada positiva de la mezcla con un tipo de uso «producción».
  const deProduccion = new Set(tipos.filter(tipo => tipo.uso === 'produccion').map(tipo => tipo.clave))
  const preparaciones = movimientos.rows.filter(fila => fila.idInsumo === mezcla.id && fila.cantidad > 0 && deProduccion.has(fila.tipo))

  return <Modal title={`Detalle: ${mezcla.nombre}`} onClose={onClose}>
    <h3>Fórmula de una tanda</h3>
    <table className="tabla"><thead><tr><th>Insumo</th><th>Cantidad</th><th>Costo por g / ml</th><th>Costo</th><th>% del costo</th></tr></thead><tbody>
      {filas.map(fila => <tr key={fila.idInsumo}><td>{fila.nombre}</td><td>{fila.cantidadTexto}</td>
        <td>{fila.costoPorTexto ?? <span className="peligro">Sin costo</span>}</td><td>{fila.costo === null ? '—' : cop(fila.costo)}</td>
        <td>{fila.costo === null || costo.total === 0 ? '—' : `${formatoCantidad(Math.round(fila.costo / costo.total * 1000) / 10)} %`}</td></tr>)}
    </tbody></table>
    <table className="tabla"><tbody>
      <tr><th>Lleva</th><td><strong>{composicion(items, insumos, unidades)}</strong></td></tr>
      <tr><th>Rinde</th><td>{textoCantidad(rendimiento, mezcla, unidades)} · {formatoCantidad(porciones)} de {textoCantidad(rendimiento / porciones, mezcla, unidades)}</td></tr>
      <tr><th>Costo de la tanda</th><td><strong>{cop(costo.total)}</strong></td></tr>
      <tr><th>Costo por unidad</th><td>{cop(costo.total / porciones)}</td></tr>
      <tr><th>Costo por medida</th><td>{rendimiento > 0 ? textoCostoPorMedida(costo.total / rendimiento, mezcla, unidades) : '—'}</td></tr>
    </tbody></table>
    {costo.sinCosto.length > 0 && <p className="ayuda peligro">El costo está incompleto: sin precio de compra en {costo.sinCosto.join(', ')}.</p>}
    <p className="ayuda">Estos costos son con el precio promedio de hoy; cada preparación conserva el que tenía al hacerse.</p>

    <SimuladorMezcla componentes={items} rendimiento={rendimiento} porciones={porciones} mezcla={mezcla} insumos={insumos} unidades={unidades} existencias={existencias} />

    <h3>En stock</h3>
    <table className="tabla"><thead><tr><th>Lugar</th><th>Cantidad</th><th>Unidades</th><th>Valor</th></tr></thead><tbody>
      {enStock.map(fila => <tr key={fila.id}><td>{nombreDeLugar(fila, estaciones, bodegas)}</td><td>{textoCantidad(fila.cantidad, mezcla, unidades)}</td>
        <td>{textoUnidades(fila, unidades) || '—'}</td><td>{fila.valor ? cop(fila.valor) : '—'}</td></tr>)}
      {enStock.length === 0 && <tr><td colSpan={4} className="vacio">No hay stock de esta mezcla.</td></tr>}
    </tbody></table>

    <h3>Preparaciones</h3>
    {movimientos.error && <Notice kind="error">{movimientos.error}</Notice>}
    <table className="tabla"><thead><tr><th>Fecha</th><th>Lugar</th><th>Preparado</th><th>Unidades</th><th>Costo</th></tr></thead><tbody>
      {preparaciones.map(fila => <tr key={fila.id}><td>{fila.createdAt ? new Date(fila.createdAt).toLocaleString('es-CO') : '—'}</td>
        <td>{nombreDeLugar(fila, estaciones, bodegas)}</td><td>{textoCantidad(fila.cantidad, mezcla, unidades)}</td>
        <td>{fila.unidades ? formatoCantidad(fila.unidades) : '—'}</td><td>{cop(fila.valorTotal ?? 0)}</td></tr>)}
      {movimientos.loading && <tr><td colSpan={5}><Preloader /></td></tr>}
      {!movimientos.loading && preparaciones.length === 0 && <tr><td colSpan={5} className="vacio">Aún no se ha preparado.</td></tr>}
    </tbody></table>
  </Modal>
}
