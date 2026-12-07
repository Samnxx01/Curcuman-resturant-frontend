import { useState } from 'react'
import type { FormEvent } from 'react'
import { useServices } from '../../context/services'
import { errorMessage } from '../../domain/errors'
import { alternarRol } from '../../domain/usuarios'
import { useCrud } from '../../hooks/useCrud'
import { useNotifier } from '../../hooks/useToasts'
import { Modal } from '../ui/Modal'
import { Notice, TextField } from '../ui/fields'

const vacio = () => ({ name: '', email: '', password: '', roleIds: [] as string[] })
/** Crea un usuario desde administración, con sus roles. La lista de usuarios se actualiza sola al guardar. */
export function NuevoUsuarioModal({ token, onClose }: { token: string; onClose: () => void }) {
  const { users } = useServices()
  const notifier = useNotifier()
  const roles = useCrud('roles', token)
  const [draft, setDraft] = useState(vacio)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    if (draft.password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return }
    setGuardando(true)
    try {
      const creado = await users.create(token, { ...draft, name: draft.name.trim(), email: draft.email.trim() })
      notifier.show('ok', `Usuario ${creado.name} creado`)
      setDraft(vacio()); setError(''); onClose()
    } catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message) } finally { setGuardando(false) }
  }
  return <Modal title="Nuevo usuario" onClose={onClose}>
    {(error || roles.error) && <Notice kind="error">{error || roles.error}</Notice>}
    <form className="card" onSubmit={enviar}>
      <TextField label="Nombre" minLength={2} maxLength={100} required value={draft.name} onChange={e => set({ name: e.target.value })} />
      <TextField label="Correo" type="email" maxLength={254} required autoComplete="off" value={draft.email} onChange={e => set({ email: e.target.value })} />
      <TextField label="Contraseña (mínimo 8 caracteres)" type="password" minLength={8} required autoComplete="new-password" value={draft.password} onChange={e => set({ password: e.target.value })} />
      <fieldset className="grupo"><legend>Roles</legend>
        {roles.rows.filter(rol => rol.estado).length === 0 && <p className="ayuda">No hay roles activos: el usuario se creará sin roles.</p>}
        {roles.rows.filter(rol => rol.estado).map(rol => <label key={rol.id} className="check">
          <input type="checkbox" checked={draft.roleIds.includes(rol.id)} onChange={() => set({ roleIds: alternarRol(draft.roleIds, rol.id) })} /> {rol.nombre}</label>)}
      </fieldset>
      <div className="actions"><button className="primary" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Crear usuario'}</button></div>
    </form>
  </Modal>
}
