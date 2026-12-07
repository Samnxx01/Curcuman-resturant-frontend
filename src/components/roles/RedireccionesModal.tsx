import { useRedirecciones } from '../../hooks/useRedirecciones'
import type { DestinoOpcion } from '../../domain/redirects'
import { Modal } from '../ui/Modal'
import { Notice } from '../ui/fields'

const Destino = ({ etiqueta, valor, opciones, onChange }: { etiqueta: string; valor: string; opciones: DestinoOpcion[]; onChange: (path: string) => void }) =>
  <label>{etiqueta}
    <select value={valor} onChange={e => onChange(e.target.value)}>
      <option value="">Por defecto</option>
      {valor && !opciones.some(item => item.path === valor) && <option value={valor}>{valor} (ruta no disponible)</option>}
      {opciones.map(item => <option key={item.path} value={item.path}>{item.title} — {item.path}</option>)}
    </select></label>

/** Define, por rol, a qué ruta se navega después de iniciar sesión y después de cerrarla. */
export function RedireccionesModal({ token, destinos, onClose }: { token: string; destinos: DestinoOpcion[]; onClose: () => void }) {
  const view = useRedirecciones(token)
  return <Modal title="Redirecciones por rol" onClose={onClose}>
    {view.error && <Notice kind="error">{view.error}</Notice>}
    <p className="ayuda">Elige a qué pantalla llega cada rol <strong>después de iniciar sesión</strong> y <strong>después de cerrar sesión</strong>. “Por defecto” mantiene el comportamiento normal. Si una persona tiene varios roles, se usa el primero (por nombre) que defina el destino. Se aplica en su próximo inicio de sesión.</p>
    {view.roles.length === 0 && <p className="ayuda">No hay roles activos. Crea uno primero.</p>}
    <div className="redirecciones">{view.roles.map(rol => {
      const valores = view.valores(rol.id)
      return <div key={rol.id} className="card redireccion">
        <h3>{rol.nombre}</h3>
        <Destino etiqueta="Al iniciar sesión ir a" valor={valores.login} opciones={destinos} onChange={path => view.cambiar(rol.id, { login: path })} />
        <Destino etiqueta="Al cerrar sesión ir a" valor={valores.logout} opciones={destinos} onChange={path => view.cambiar(rol.id, { logout: path })} />
        <div className="actions"><button type="button" className="primary" disabled={!view.modificado(rol.id) || view.guardando === rol.id} onClick={() => void view.guardar(rol.id)}>
          {view.guardando === rol.id ? 'Guardando…' : 'Guardar'}</button></div>
      </div>
    })}</div>
  </Modal>
}
