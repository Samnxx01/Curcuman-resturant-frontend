import { textoCantidad, textoPeso } from './inventario'
import type { Existencia, IngredienteReceta, Insumo, Mezcla, MezclaDeReceta, UnidadMedida } from './inventario'
import { costoDeMezcla, filasMezcla } from './mezcla'
import type { FilaMezcla } from './mezcla'

/** Para cuántos platos alcanza el stock de una receta y qué habría que reponer para llegar a la meta. Solo consulta: no mueve inventario. */

export interface FilaDisponibilidad extends FilaMezcla {
  alcanzaPara: number
  /** Lo que se necesita en total para la meta; vacío si no hay meta. */
  necesarioTexto: string
  /** Lo que falta para la meta; vacío si alcanza o no hay meta. */
  faltanTexto: string
  /** Cómo reponer lo que falta para la meta; vacío si alcanza o no hay meta. */
  reponer: string
}
export interface Disponibilidad {
  filas: FilaDisponibilidad[]
  /** Platos que se pueden preparar hoy: manda el ingrediente más escaso. */
  platos: number
  limitan: string[]
  /** Centavos de un plato, sin contar lo que no tiene precio de compra. */
  costo: number
  sinCosto: string[]
}

/** Una mezcla se repone en tandas; lo comprado, en paquetes del tamaño promedio que hay en stock (si se conoce). */
function comoReponer(falta: number, insumo: Insumo | undefined, existencias: Existencia[], unidades: UnidadMedida[]): string {
  if (insumo?.mezcla) {
    const tandas = Math.ceil(falta / insumo.mezcla.rendimiento - 1e-6)
    return `prepara ${tandas} ${tandas === 1 ? 'tanda' : 'tandas'}`
  }
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  const base = propia && (propia.idBase ?? propia.id)
  const paquetes = existencias.filter(fila => fila.idInsumo === insumo?.id && fila.idUnidadPeso === base && (fila.unidades ?? 0) > 0 && (fila.peso ?? 0) > 0)
  const cuantos = paquetes.reduce((suma, fila) => suma + (fila.unidades ?? 0), 0)
  if (!propia || cuantos <= 0) return `faltan ${textoCantidad(falta, insumo, unidades)}`
  const tamano = paquetes.reduce((suma, fila) => suma + (fila.peso ?? 0), 0) / cuantos
  return `compra ${Math.ceil(falta * propia.factor / tamano - 1e-6)} más de ${textoPeso(tamano, base, unidades)}`
}

/** Ingredientes de una porción de la mezcla: la fórmula de la tanda repartida entre sus porciones. */
export const porPorcion = (componentes: IngredienteReceta[], porciones: number): IngredienteReceta[] =>
  porciones > 0 ? componentes.map(item => ({ ...item, cantidad: item.cantidad / porciones })) : []

/** Todo lo que gasta un plato: sus ingredientes y, por cada mezcla asociada, las porciones convertidas a cantidad. */
export function ingredientesDeReceta(receta: { items: IngredienteReceta[]; mezclas?: MezclaDeReceta[] }, mezclas: Mezcla[]): IngredienteReceta[] {
  return [...receta.items, ...(receta.mezclas ?? []).flatMap(asociada => {
    const mezcla = mezclas.find(item => item.id === asociada.idMezcla)
    return mezcla ? [{ idInsumo: mezcla.idInsumo, cantidad: asociada.porciones * mezcla.rendimiento / mezcla.porciones }] : []
  })]
}

/** `items` son los ingredientes de un plato (o porción); `existencias`, el stock que cuenta; `objetivo`, la meta de platos (0 = sin meta). */
export function disponibilidad(items: IngredienteReceta[], insumos: Insumo[], unidades: UnidadMedida[], existencias: Existencia[], objetivo = 0): Disponibilidad {
  const base = filasMezcla(items.filter(item => item.cantidad > 0), insumos, unidades, existencias)
  const filas = base.map(fila => {
    const insumo = insumos.find(item => item.id === fila.idInsumo)
    const falta = fila.cantidad * objetivo - fila.disponible
    return {
      ...fila, alcanzaPara: Math.max(0, Math.floor(fila.disponible / fila.cantidad + 1e-6)),
      necesarioTexto: objetivo > 0 ? textoCantidad(fila.cantidad * objetivo, insumo, unidades) : '',
      faltanTexto: falta > 1e-6 ? textoCantidad(falta, insumo, unidades) : '',
      reponer: falta > 1e-6 ? comoReponer(falta, insumo, existencias, unidades) : '',
    }
  })
  const platos = filas.length ? Math.min(...filas.map(fila => fila.alcanzaPara)) : 0
  const { total, sinCosto } = costoDeMezcla(base)
  return { filas, platos, limitan: filas.filter(fila => fila.alcanzaPara === platos).map(fila => fila.nombre), costo: total, sinCosto }
}
