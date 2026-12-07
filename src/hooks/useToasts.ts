import { useSyncExternalStore } from 'react'
import { useServices } from '../context/services'

/** Lista de avisos para pintarlos. */
export function useToasts() {
  const { toasts } = useServices()
  const items = useSyncExternalStore(toasts.subscribe, toasts.snapshot)
  return { items, dismiss: toasts.dismiss }
}
/** Emisor de avisos para hooks de acciones. */
export const useNotifier = () => useServices().toasts
