import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { disponibilidad, porPorcion } from '../../domain/disponibilidad'
import { formatoCantidad, textoCantidad } from '../../domain/inventario'
import type { Existencia, IngredienteReceta, Insumo, UnidadMedida } from '../../domain/inventario'
import { cop } from '../../domain/format'
import { TextField } from '../ui/fields'

type Props = {
  componentes: IngredienteReceta[]; /** Cuánto resulta de una tanda, en la unidad de la mezcla. */ rendimiento: number; /** Porciones por tanda de la mezcla. */ porciones: number
  mezcla: Pick<Insumo, 'idUnidad' | 'unidad'>; insumos: Insumo[]; unidades: UnidadMedida[]; existencias: Existencia[]
  /** Al armar la mezcla, el número de porciones lo guarda el formulario; en el detalle es solo una consulta. */ quiero?: string; onQuiero?: (valor: string) => void
}
// Enter no debe guardar el formulario que contiene el simulador.
const sinEnviar = (event: KeyboardEvent) => { if (event.key === 'Enter') event.preventDefault() }

/** Cantidad exacta de cada insumo para sacar las porciones pedidas, y qué falta. No guarda ni mueve nada. */
export function SimuladorMezcla({ componentes, rendimiento, porciones, mezcla, insumos, unidades, existencias, quiero: elegido, onQuiero }: Props) {
  // En el detalle arranca con las porciones de la mezcla.
  const [propio, setPropio] = useState(() => porciones > 0 ? String(porciones) : '')
  const armando = onQuiero !== undefined
  const quiero = elegido ?? propio
  // Lo que se necesita de cada insumo solo depende de las porciones; el peso (que exige la unidad de la mezcla) es un dato aparte.
  const porcion = porciones > 0 && rendimiento > 0 ? rendimiento / porciones : 0
  const objetivo = Math.max(0, Math.floor(Number(quiero) || 0))
  const medida = (cantidad: number) => textoCantidad(cantidad, mezcla as Insumo, unidades)
  const datos = disponibilidad(porPorcion(componentes, porciones), insumos, unidades, existencias, objetivo)
  const titulo = `${formatoCantidad(objetivo)} ${objetivo === 1 ? 'porción' : 'porciones'}`
  return <fieldset className="grupo"><legend>{armando ? 'Porciones' : 'Simular porciones'}</legend>
    <TextField label={armando ? '¿Cuántas porciones vas a preparar?' : 'Cuántas porciones quiero'} type="number" min={0} step={1} value={quiero} onChange={e => (onQuiero ?? setPropio)(e.target.value)} onKeyDown={sinEnviar} />
    {datos.filas.length === 0 && <p className="ayuda">Añade los ingredientes para ver el cálculo.</p>}
    {datos.filas.length > 0 && objetivo === 0 && <p className="ayuda">Escribe cuántas porciones quieres.</p>}
    {datos.filas.length > 0 && objetivo > 0 && <>
      <p className="ayuda">Para sacar <strong>{titulo}</strong>{porcion > 0 && <> de {medida(porcion)} ({medida(porcion * objetivo)} en total)</>} necesitas:</p>
      <table className="tabla"><thead><tr><th>Insumo</th><th>Necesitas</th><th>1 porción</th><th>Tienes</th><th>¿Alcanza?</th></tr></thead><tbody>
        {datos.filas.map(fila => <tr key={fila.idInsumo}><td>{fila.nombre}</td><td><strong>{fila.necesarioTexto}</strong></td><td>{fila.cantidadTexto}</td><td>{fila.disponibleTexto}</td>
          <td>{!fila.reponer ? '✅ Sí' : <span className="peligro">❌ Faltan {fila.faltanTexto}{!fila.reponer.startsWith('faltan') && ` (${fila.reponer})`}</span>}</td></tr>)}
      </tbody></table>
      <p className="ayuda">Costo de {titulo}: <strong>{cop(datos.costo * objetivo)}</strong>{datos.sinCosto.length > 0 && <span className="peligro"> (incompleto: sin precio de compra en {datos.sinCosto.join(', ')})</span>}</p>
    </>}
    <p className="ayuda">{armando ? 'Al guardar, la mezcla queda para esa cantidad de porciones; el inventario no se mueve.' : 'Es solo una simulación: no cambia la mezcla ni el inventario.'} Cuenta el stock de todos los lugares; al preparar solo vale el del lugar que elijas.</p>
  </fieldset>
}
