import { costoPromedioInsumo } from './porcionado'
import { textoCantidad, textoCostoPorMedida, textoPeso } from './inventario'
import type { Existencia, IngredienteReceta, Insumo, UnidadMedida } from './inventario'

/** Cuentas de una mezcla (insumo hecho de otros insumos). Son una vista previa: el servidor vuelve a calcular al preparar. */

export interface FilaMezcla {
  idInsumo: string; nombre: string
  /** Textos en g o ml mientras no completen un kilo o un litro. */ cantidadTexto: string; disponibleTexto: string; costoPorTexto: string | null
  /** En la unidad del insumo, ya multiplicada por las tandas. */ cantidad: number
  /** Centavos por unidad de stock; null si no hay compras con precio. */ costoPorUnidad: number | null
  costo: number | null; disponible: number
}

const enUnidad = (cantidad: number, de: UnidadMedida | undefined, a: UnidadMedida | undefined) => de && a ? cantidad * de.factor / a.factor : cantidad

/** Una fila por insumo elegido. `existencias` es el stock que cuenta: todo, o solo el del lugar donde se prepara. */
export function filasMezcla(items: IngredienteReceta[], insumos: Insumo[], unidades: UnidadMedida[], existencias: Existencia[], tandas = 1): FilaMezcla[] {
  return items.filter(item => item.idInsumo).map(item => {
    const insumo = insumos.find(row => row.id === item.idInsumo)
    const propia = unidades.find(row => row.id === insumo?.idUnidad)
    const elegida = unidades.find(row => row.id === (item.idUnidad ?? insumo?.idUnidad))
    const cantidad = enUnidad(item.cantidad, elegida, propia) * tandas
    const costoPorUnidad = costoPromedioInsumo(existencias, item.idInsumo)
    const disponible = existencias.filter(fila => fila.idInsumo === item.idInsumo).reduce((suma, fila) => suma + fila.cantidad, 0)
    return {
      idInsumo: item.idInsumo, nombre: insumo?.nombre ?? '?', cantidad, costoPorUnidad, costo: costoPorUnidad === null ? null : costoPorUnidad * cantidad, disponible,
      cantidadTexto: textoCantidad(cantidad, insumo, unidades), disponibleTexto: textoCantidad(disponible, insumo, unidades),
      costoPorTexto: costoPorUnidad === null ? null : textoCostoPorMedida(costoPorUnidad, insumo, unidades),
    }
  })
}

/** 6 decimales por porción para que, al volver a multiplicar, el total no arrastre residuos (1000 ÷ 15 × 15 = 1000). */
export const dividirEnPorciones = (componentes: IngredienteReceta[], porciones: number): IngredienteReceta[] =>
  componentes.map(item => ({ ...item, cantidad: Math.round(item.cantidad / (porciones || 1) * 1e6) / 1e6 }))
/** Total de cada ingrediente para esa cantidad de porciones (4 decimales, como guarda el servidor). */
export const multiplicarPorPorciones = (porPorcion: IngredienteReceta[], porciones: number): IngredienteReceta[] =>
  porPorcion.map(item => ({ ...item, cantidad: Math.round(item.cantidad * porciones * 1e4) / 1e4 }))

/** Costo total (centavos) de lo que sí tiene precio, y los insumos que no lo tienen. */
export function costoDeMezcla(filas: FilaMezcla[]): { total: number; sinCosto: string[] } {
  return { total: filas.reduce((suma, fila) => suma + (fila.costo ?? 0), 0), sinCosto: filas.filter(fila => fila.costo === null).map(fila => fila.nombre) }
}

/** Lo que lleva una tanda separado por medida, p. ej. «80 g + 50 ml». */
export function composicion(items: IngredienteReceta[], insumos: Insumo[], unidades: UnidadMedida[]): string {
  const porMedida = new Map<string, number>()
  for (const item of items.filter(row => row.idInsumo && row.cantidad > 0)) {
    const insumo = insumos.find(row => row.id === item.idInsumo)
    const elegida = unidades.find(row => row.id === (item.idUnidad ?? insumo?.idUnidad))
    if (!elegida) continue
    const base = elegida.idBase ?? elegida.id
    porMedida.set(base, (porMedida.get(base) ?? 0) + item.cantidad * elegida.factor)
  }
  return [...porMedida].map(([base, total]) => textoPeso(total, base, unidades)).join(' + ')
}

/** Suma de los insumos expresada en la unidad de la mezcla; `excluidos` son los de otra magnitud (p. ej. piezas en una mezcla en g). */
export function sumaDeInsumos(items: IngredienteReceta[], idUnidad: string, insumos: Insumo[], unidades: UnidadMedida[]): { total: number; excluidos: string[] } {
  const destino = unidades.find(row => row.id === idUnidad)
  let total = 0
  const excluidos: string[] = []
  for (const item of items.filter(row => row.idInsumo)) {
    const insumo = insumos.find(row => row.id === item.idInsumo)
    const elegida = unidades.find(row => row.id === (item.idUnidad ?? insumo?.idUnidad))
    if (destino && elegida && (elegida.idBase ?? elegida.id) === (destino.idBase ?? destino.id)) total += enUnidad(item.cantidad, elegida, destino)
    else excluidos.push(insumo?.nombre ?? '?')
  }
  return { total: Math.round(total * 10000) / 10000, excluidos }
}
