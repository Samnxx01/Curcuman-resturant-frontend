import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import type { Estacion } from '../../domain/estaciones'
import { etiquetaTipo, formatoCantidad, nombreDeLugar, textoCantidad, textoPeso } from '../../domain/inventario'
import type { Bodega, Insumo, Proveedor, TipoMovimiento, UnidadMedida, MovimientoInventario } from '../../domain/inventario'
import { cop } from '../../domain/format'
import { Notice } from '../ui/fields'

/** Kárdex: los últimos 500 movimientos, del más reciente al más antiguo. Es solo lectura; los errores se corrigen con otro movimiento. */
export function MovimientosSection({ token }: { token: string }) {
  const crud = useInventarioCrud<MovimientoInventario>('movimientosinventario', token, { maxPaginas: 5 })
  const insumos = useInventarioCrud<Insumo>('insumos', token).rows
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const estaciones = useEstacionesCrud<Estacion>('estaciones', token).rows
  const bodegas = useInventarioCrud<Bodega>('bodegas', token).rows
  const proveedores = useInventarioCrud<Proveedor>('proveedores', token).rows
  const tipos = useInventarioCrud<TipoMovimiento>('tiposmovimiento', token).rows
  const paginacion = usePaginacion(crud.rows)
  return <div>
    {crud.error && <Notice kind="error">{crud.error}</Notice>}
    <table className="tabla"><thead><tr><th>Fecha</th><th>Tipo</th><th>Insumo</th><th>Lugar</th><th>Cantidad</th><th>Saldo</th><th>Peso</th><th>Valor</th><th>Proveedor</th><th>Motivo</th></tr></thead><tbody>
      {paginacion.items.map(fila => { const insumo = insumos.find(item => item.id === fila.idInsumo); return <tr key={fila.id}>
        <td>{fila.createdAt ? new Date(fila.createdAt).toLocaleString('es-CO') : '—'}</td><td>{etiquetaTipo(fila.tipo, tipos)}</td><td>{insumo?.nombre ?? '—'}</td>
        <td>{nombreDeLugar(fila, estaciones, bodegas)}</td>
        <td>{fila.cantidad > 0 ? '+' : ''}{textoCantidad(fila.cantidad, insumo, unidades)}{fila.unidades ? ` (${formatoCantidad(Math.abs(fila.unidades))} u.)` : ''}</td><td>{textoCantidad(fila.saldo, insumo, unidades)}</td><td>{fila.pesoTotal ? `${fila.pesoTotal > 0 ? '+' : ''}${textoPeso(fila.pesoTotal, fila.idUnidadPeso, unidades)}` : '—'}</td><td>{fila.valorTotal ? `${fila.valorTotal > 0 ? '+' : ''}${cop(fila.valorTotal)}` : '—'}</td><td>{proveedores.find(item => item.id === fila.idProveedor)?.nombre ?? '—'}</td><td>{fila.motivo}</td></tr> })}
      {crud.loading && <tr><td colSpan={10}><Preloader /></td></tr>}
      {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={10} className="vacio">Aún no hay movimientos.</td></tr>}
    </tbody></table>
    <Paginador {...paginacion} />
  </div>
}
