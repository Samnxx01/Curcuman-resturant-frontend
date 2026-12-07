import { conFormula } from '../domain/inventario'
import type { Insumo, Mezcla } from '../domain/inventario'
import { useInventarioCrud } from './useInventarioCrud'

/** Insumos con la fórmula de los que son mezcla; las mezclas viven en su propia colección y se exponen aparte. */
export function useInsumos(token: string) {
  const insumos = useInventarioCrud<Insumo>('insumos', token, { tambien: ['mezclas'] })
  const mezclas = useInventarioCrud<Mezcla>('mezclas', token)
  return { ...insumos, rows: conFormula(insumos.rows, mezclas.rows), mezclas }
}
