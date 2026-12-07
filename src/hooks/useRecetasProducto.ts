import type { Existencia, Receta, UnidadMedida } from '../domain/inventario'
import { useInsumos } from './useInsumos'
import { useInventarioCrud } from './useInventarioCrud'

/** Lo que el formulario de producto consulta del inventario: las recetas que puede elegir y con qué calcularlas. */
export function useRecetasProducto(token: string) {
  const recetas = useInventarioCrud<Receta>('recetas', token)
  const insumos = useInsumos(token)
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token)
  const existencias = useInventarioCrud<Existencia>('existencias', token)
  return {
    recetas: recetas.rows, insumos: insumos.rows, mezclas: insumos.mezclas.rows, unidades: unidades.rows, existencias: existencias.rows,
    /** Error de carga (p. ej. sin permiso para leer inventario); no impide guardar el producto. */
    error: recetas.error || insumos.error || unidades.error || existencias.error || insumos.mezclas.error,
  }
}
