import { agregarToast, quitarToast, TOAST_MS } from '../domain/toasts'
import type { Toast } from '../domain/toasts'
import type { Notifier } from '../domain/ports'

// Almacén externo mínimo: la UI se suscribe y los hooks emiten avisos sin depender de React.
let toasts: Toast[] = []
let next = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(listener => listener())

export const notifier: Notifier = {
  show(kind, message) {
    const id = next++
    toasts = agregarToast(toasts, { id, kind, message })
    emit()
    window.setTimeout(() => notifier.dismiss(id), TOAST_MS)
  },
  dismiss(id) { toasts = quitarToast(toasts, id); emit() },
  subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener) } },
  snapshot: () => toasts,
}
