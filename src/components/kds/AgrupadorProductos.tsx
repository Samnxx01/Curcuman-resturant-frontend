import { agruparProductos } from '../../domain/estaciones'
import type { OrdenKds } from '../../domain/estaciones'

/** Suma los productos iguales de todos los tickets para producir por lotes. */
export function AgrupadorProductos({ ordenes }: { ordenes: OrdenKds[] }) {
  const grupos = agruparProductos(ordenes)
  if (grupos.length === 0) return null
  return <aside className="kds-agrupador card" aria-label="Producción total por producto">
    <h3>Total por producto</h3>
    <ul>{grupos.map(grupo => <li key={grupo.clave}><strong>{grupo.cantidad}×</strong> {grupo.nombre} <small>({grupo.tickets} ticket{grupo.tickets === 1 ? '' : 's'})</small></li>)}</ul>
  </aside>
}
