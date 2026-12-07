import type { Existencia, Insumo, UnidadMedida } from './inventario'

/** Cálculo de porcionado: repartir una cantidad de insumo (y su costo) en porciones. No cambia el inventario. */

/** Costo promedio (centavos) por unidad de stock del insumo, según lo que hay con costo registrado; null si no hay. */
export function costoPromedioInsumo(existencias: Existencia[], idInsumo: string): number | null {
  const filas = existencias.filter(fila => fila.idInsumo === idInsumo && fila.cantidad > 0 && (fila.valor ?? 0) > 0)
  const cantidad = filas.reduce((suma, fila) => suma + fila.cantidad, 0)
  return cantidad > 0 ? filas.reduce((suma, fila) => suma + (fila.valor ?? 0), 0) / cantidad : null
}

/** Peso (en la unidad base de peso) de cada unidad de stock, para insumos que se cuentan en piezas; null si se cuentan ya en peso o no hay dato. */
export function pesoDeUnidad(existencias: Existencia[], insumo: Insumo | undefined, unidades: UnidadMedida[]): { peso: number; idUnidad: string } | null {
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  const filas = existencias.filter(fila => fila.idInsumo === insumo?.id && fila.cantidad > 0 && (fila.peso ?? 0) > 0 && fila.idUnidadPeso)
  const idUnidad = filas[0]?.idUnidadPeso
  if (!idUnidad || (propia && (propia.idBase ?? propia.id) === idUnidad)) return null
  const cantidad = filas.reduce((suma, fila) => suma + fila.cantidad, 0)
  return { peso: filas.reduce((suma, fila) => suma + (fila.peso ?? 0), 0) / cantidad, idUnidad }
}

export type ModoPorcionado = 'numero' | 'tamano'
export interface Porcionado { porciones: number; tamano: number; sobrante: number; costoLote: number | null; costoPorPorcion: number | null }

/**
 * `cantidad` y `valor` (número de porciones o tamaño de cada una, según `modo`) van en la misma unidad de stock.
 * El costo del lote se reparte en proporción: costo por porción = costo del lote × tamaño ÷ cantidad. Devuelve null si falta un dato.
 */
export function porcionar(cantidad: number, modo: ModoPorcionado, valor: number, costoLote: number | null): Porcionado | null {
  if (!(cantidad > 0) || !(valor > 0)) return null
  const porciones = modo === 'numero' ? valor : Math.floor(cantidad / valor + 1e-9)
  if (!Number.isInteger(porciones) || porciones < 1) return null
  const tamano = modo === 'numero' ? cantidad / porciones : valor
  const sobrante = Math.max(0, cantidad - porciones * tamano)
  return { porciones, tamano, sobrante: sobrante < 1e-6 ? 0 : sobrante, costoLote, costoPorPorcion: costoLote === null ? null : costoLote * tamano / cantidad }
}
