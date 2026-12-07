import { cancelar, responder, useConfirmacion } from '../../hooks/useConfirmacion'
import { Modal } from './Modal'

/** Modal de confirmación de toda la aplicación. Se abre encima de cualquier otro modal; Escape, ✕ o el fondo cancelan. */
export function ConfirmacionHost() {
  const pendiente = useConfirmacion()
  if (!pendiente) return null
  return <Modal title={pendiente.titulo} onClose={cancelar} className="confirmacion">
    <p>{pendiente.mensaje}</p>
    <div className="actions">
      <button type="button" className="secondary" onClick={cancelar}>Cancelar</button>
      <button type="button" className="danger" onClick={() => responder(true)}>{pendiente.accion}</button>
    </div>
  </Modal>
}
