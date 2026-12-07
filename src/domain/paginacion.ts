export const TAMANO_PAGINA = 10

export interface Pagina<T> { items: T[]; pagina: number; paginas: number; total: number; desde: number; hasta: number }
/** Recorta una lista a la página pedida; si la página ya no existe (p. ej. se borró el último registro) usa la última. */
export function paginar<T>(items: T[], pagina: number, tamano = TAMANO_PAGINA): Pagina<T> {
  const total = items.length
  const paginas = Math.max(1, Math.ceil(total / tamano))
  const actual = Math.min(Math.max(1, pagina), paginas)
  const inicio = (actual - 1) * tamano
  return { items: items.slice(inicio, inicio + tamano), pagina: actual, paginas, total, desde: total === 0 ? 0 : inicio + 1, hasta: Math.min(total, inicio + tamano) }
}
