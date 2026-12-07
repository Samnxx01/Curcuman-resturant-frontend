import { usePersistedToggle } from '../../hooks/useToggle'
import type { DestinoOpcion } from '../../domain/redirects'
import { CorporativoModal } from '../corporativo/CorporativoModal'
import { LimitesRolesModal } from './LimitesRolesModal'
import { RedireccionesModal } from './RedireccionesModal'
import { RolesPanel } from './RolesPanel'
import { UsuariosRolesModal } from './UsuariosRolesModal'

export function RolesPage({ token, destinos }: { token: string; destinos: DestinoOpcion[] }) {
  const usuarios = usePersistedToggle('modal:usuarios')
  const redirecciones = usePersistedToggle('modal:redirecciones')
  const limites = usePersistedToggle('modal:limites')
  const identidad = usePersistedToggle('identidad:abierta')
  return <div className="gestion">
    <h1 className="titulo">Roles y permisos</h1>
    <div className="page-head">
      <p className="ayuda">Necesitas permisos de administración (<code>roles</code>, <code>acciones</code>) para guardar cambios.</p>
      <div className="actions">
        <button type="button" className="secondary" onClick={limites.open}>Límite de acciones</button>
        <button type="button" className="secondary" onClick={redirecciones.open}>Redirecciones</button>
        <button type="button" className="secondary" onClick={usuarios.open}>Usuarios y roles</button>
        <button type="button" className="secondary" onClick={identidad.open}>Identidad corporativa</button>
      </div>
    </div>
    <RolesPanel token={token} />
    {usuarios.on && <UsuariosRolesModal token={token} onClose={usuarios.close} />}
    {limites.on && <LimitesRolesModal token={token} onClose={limites.close} />}
    {identidad.on && <CorporativoModal token={token} onClose={identidad.close} />}
    {redirecciones.on && <RedireccionesModal token={token} destinos={destinos} onClose={redirecciones.close} />}
  </div>
}
