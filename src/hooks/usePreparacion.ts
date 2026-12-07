import { useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import { nuevoEvento, origenDe } from '../domain/inventario'
import { useNotifier } from './useToasts'

/** Envío de la preparación de una mezcla; devuelve true si quedó registrada. */
export function usePreparacion(token: string) {
  const { inventario } = useServices()
  const notifier = useNotifier()
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  async function preparar(idInsumo: string, idSucursal: string, lugar: string, tandas: number): Promise<boolean> {
    if (!lugar) { setError('Elige la bodega o estación donde se prepara.'); return false }
    if (!(tandas > 0)) { setError('Escribe cuántas tandas vas a preparar.'); return false }
    setEnviando(true)
    try {
      await inventario.preparar(token, { clientEventId: nuevoEvento(), idInsumo, idSucursal, tandas, ...origenDe(lugar) })
      setError(''); notifier.show('ok', 'Mezcla preparada'); return true
    } catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message); return false } finally { setEnviando(false) }
  }
  return { preparar, error, enviando }
}
