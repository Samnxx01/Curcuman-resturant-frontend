import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { SelectField } from '../ui/fields'
import type { OrdenKds } from '../../domain/estaciones'
import type { User } from '../../domain/models'

/** Elige a quién reasignar la orden entre las personas permitidas de la estación. */
export function ReasignarDialog({ orden, usuarios, permitidos, onConfirmar, onClose }: {
  orden: OrdenKds; usuarios: User[]; permitidos: string[]; onConfirmar: (idUsuario: string) => void; onClose: () => void
}) {
  const opciones = permitidos.length > 0 ? usuarios.filter(usuario => permitidos.includes(usuario.id)) : usuarios
  const [elegido, setElegido] = useState('')
  return <Modal title={`Reasignar pedido ${orden.numeroPedido}`} onClose={onClose}>
    {opciones.length === 0 && <p className="ayuda">No se pudo cargar la lista de personas (requiere permiso de usuarios).</p>}
    <SelectField label="Responsable" value={elegido} onChange={event => setElegido(event.target.value)}>
      <option value="">Selecciona una persona</option>
      {opciones.map(usuario => <option key={usuario.id} value={usuario.id}>{usuario.name}</option>)}
    </SelectField>
    <div className="actions">
      <button type="button" className="primary" disabled={!elegido} onClick={() => { onConfirmar(elegido); onClose() }}>Reasignar</button>
      <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
    </div>
  </Modal>
}
