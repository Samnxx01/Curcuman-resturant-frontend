import type { Disponibilidad } from '../../domain/disponibilidad'
import { formatoCantidad } from '../../domain/inventario'
import { cop } from '../../domain/format'

/** Cálculo de una receta: para cuántos platos alcanza, cuánto cuestan y qué reponer. */
export function ResumenDisponibilidad({ datos, objetivo }: { datos: Disponibilidad; objetivo: number }) {
  if (datos.filas.length === 0) return <p className="ayuda">Añade los ingredientes para ver el cálculo.</p>
  const cumple = objetivo > 0 && datos.platos >= objetivo
  return <fieldset className="grupo"><legend>¿Para cuánto alcanza?</legend>
    <p className={objetivo > 0 && !cumple ? 'ayuda peligro' : 'ayuda'}>
      {cumple
        ? <><strong>Sí alcanza para {formatoCantidad(objetivo)} {objetivo === 1 ? 'plato' : 'platos'}.</strong> Con lo que hay podrías hacer hasta {formatoCantidad(datos.platos)}.</>
        : <><strong>Hoy te alcanza para {formatoCantidad(datos.platos)}{objetivo > 0 ? ` de ${formatoCantidad(objetivo)}` : ''} {datos.platos === 1 && objetivo === 0 ? 'plato' : 'platos'}.</strong> Lo limita: {datos.limitan.join(', ')}.</>}</p>
    <p className="ayuda">Costo de 1 plato: <strong>{cop(datos.costo)}</strong>{objetivo > 0 && <> · de {formatoCantidad(objetivo)} {objetivo === 1 ? 'plato' : 'platos'}: <strong>{cop(datos.costo * objetivo)}</strong></>}
      {datos.sinCosto.length > 0 && <span className="peligro"> (incompleto: sin precio de compra en {datos.sinCosto.join(', ')})</span>}</p>
    <ul className="ayuda">
      {datos.filas.map(fila => <li key={fila.idInsumo}>
        <span aria-hidden="true">{objetivo > 0 ? fila.reponer ? '❌ ' : '✅ ' : ''}</span>
        <strong>{fila.nombre}</strong>: {fila.cantidadTexto} por plato{fila.necesarioTexto && <>, necesitas <strong>{fila.necesarioTexto}</strong></>}, hay {fila.disponibleTexto} (para {formatoCantidad(fila.alcanzaPara)})
        {objetivo > 0 && (fila.reponer ? <span className="peligro"> → {fila.reponer}</span> : ' → suficiente')}
      </li>)}
    </ul>
  </fieldset>
}
