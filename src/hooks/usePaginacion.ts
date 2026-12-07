import { useState } from 'react'
import { paginar, TAMANO_PAGINA } from '../domain/paginacion'

/** Estado de paginación de una lista ya cargada. */
export function usePaginacion<T>(items: T[], tamano = TAMANO_PAGINA) {
  const [pagina, setPagina] = useState(1)
  const vista = paginar(items, pagina, tamano)
  return { ...vista, anterior: () => setPagina(vista.pagina - 1), siguiente: () => setPagina(vista.pagina + 1), ir: setPagina }
}
export type Paginacion<T> = ReturnType<typeof usePaginacion<T>>
