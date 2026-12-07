import { useUsuariosRoles } from '../../hooks/useUsuariosRoles'
import { usePersistedToggle } from '../../hooks/useToggle'
import { NuevoUsuarioModal } from './NuevoUsuarioModal'
import { SesionModal } from './SesionModal'
import { RolesCorporativosModal } from './RolesCorporativosModal'
import { Modal } from '../ui/Modal'
import { Paginador } from '../ui/Paginador'
import { Notice, TextField } from '../ui/fields'

type Props = { token: string; onClose: () => void }
export function UsuariosRolesModal({ token, onClose }: Props) {
  const view = useUsuariosRoles(token)
  const corporativos = usePersistedToggle('modal:rolescorporativos')
  const sesion = usePersistedToggle('modal:sesionjwt')
  const nuevo = usePersistedToggle('modal:nuevousuario')
  return <Modal title="Usuarios y roles" onClose={onClose}
    actions={<><button type="button" className="primary" onClick={nuevo.open}>Nuevo usuario</button><button type="button" className="secondary" onClick={sesion.open}>Sesión (JWT)</button><button type="button" className="secondary" onClick={corporativos.open}>Roles corporativos</button></>}>
    {nuevo.on && <NuevoUsuarioModal token={token} onClose={nuevo.close} />}
    {sesion.on && <SesionModal token={token} onClose={sesion.close} />}
    {corporativos.on && <RolesCorporativosModal token={token} onClose={corporativos.close} />}
    {view.error && <Notice kind="error">{view.error}</Notice>}
    <div className="usuarios-grid">
      <div>
        <TextField label="Buscar usuario" placeholder="Nombre o correo" value={view.query} onChange={e => view.setQuery(e.target.value)} />
        <ul className="usuarios">
          {view.users.map(user => <li key={user.id}>
            <button type="button" className={view.selected?.id === user.id ? 'usuario selected' : 'usuario'} onClick={() => view.select(user)}>
              <strong>{user.name}</strong>{!user.estado && <span className="nuevo">INACTIVO</span>}
              <small>{user.email}</small>
              <small>{view.rolesDe(user).join(', ') || 'Sin roles'}</small>
            </button></li>)}
          {view.users.length === 0 && <li className="vacio">No hay usuarios que coincidan.</li>}
        </ul>
        <Paginador {...view.paginacion} />
      </div>
      <div className="card">
        {view.selected ? <>
          <h3>{view.selected.name}</h3>
          <p className="ayuda">{view.selected.email}</p>
          <fieldset className="grupo"><legend>Roles</legend>
            {view.roles.length === 0 && <p className="ayuda">No hay roles activos. Crea uno primero.</p>}
            {view.roles.map(rol => <label key={rol.id} className="check">
              <input type="checkbox" checked={view.draft.includes(rol.id)} onChange={() => view.toggle(rol.id)} /> {rol.nombre}{rol.sistema && <span className="nuevo">SISTEMA</span>}</label>)}
          </fieldset>
          <div className="actions"><button type="button" className="primary" disabled={!view.dirty || view.saving} onClick={() => void view.save()}>{view.saving ? 'Guardando…' : 'Guardar roles'}</button></div>
        </> : <p className="ayuda">Elige un usuario de la lista para asignarle roles.</p>}
      </div>
    </div>
  </Modal>
}
