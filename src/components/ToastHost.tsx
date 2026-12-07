import { useToasts } from '../hooks/useToasts'

/** Pinta los avisos activos en la esquina; los errores se anuncian como alerta. */
export function ToastHost() {
  const { items, dismiss } = useToasts()
  return <div className="toasts" aria-live="polite">
    {items.map(toast => <div key={toast.id} className={`toast ${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      <span>{toast.message}</span>
      <button type="button" aria-label="Cerrar aviso" onClick={() => dismiss(toast.id)}>×</button>
    </div>)}
  </div>
}
