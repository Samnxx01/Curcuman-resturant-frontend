import { primerNombre } from '../domain/format'
import type { Session } from '../domain/models'
import type { RouteEntry } from '../domain/routes'
import { useCorporativo } from '../hooks/useCorporativo'
import { LogoMarca } from './ui/LogoMarca'
import { useEspecialidades } from '../hooks/useEspecialidades'
import { useToggle } from '../hooks/useToggle'

type Props = { path: string; session: Session | null; links: RouteEntry[]; go: (path: string) => void; logout: () => void }
export function Header({ path, session, links, go, logout }: Props) {
  const corp = useCorporativo()
  const { lista: especialidades, seleccionada } = useEspecialidades()
  const menu = useToggle()
  // Cada especialidad se abre en una pestaña nueva con la carta ya filtrada a ella (la modalidad elegida se comparte entre pestañas).
  const abrir = (id: string) => { menu.close(); window.open(`${window.location.pathname}?especialidad=${encodeURIComponent(id)}`, '_blank', 'noopener') }
  return <header className="site-header">
    <a className="brand" href="/" onClick={event => { event.preventDefault(); go('/') }}><LogoMarca logo={corp.logo} />{corp.logo.mostrarNombre && <span style={{ fontFamily: corp.logo.tipografia === 'display' ? 'var(--display)' : 'var(--body)' }}>{corp.nombre}{corp.eslogan && <small>{corp.eslogan}</small>}</span>}</a>
    <nav aria-label="Principal">
      {links.map(link => <a key={link.path} href={link.path} className={path === link.path ? 'active' : ''} aria-current={path === link.path ? 'page' : undefined}
        onClick={event => { event.preventDefault(); go(link.path) }}>{link.title}</a>)}
      {especialidades.length > 0 && <div className="especialidades">
        <button type="button" className="link-button" aria-haspopup="menu" aria-expanded={menu.on} onClick={menu.toggle}>Especialidades ▾</button>
        {menu.on && <div className="especialidades-lista" role="menu">
          {especialidades.map(item => <button key={item.id} type="button" role="menuitem" aria-current={seleccionada === item.id ? 'true' : undefined} onClick={() => abrir(item.id)}>{item.nombre}</button>)}
        </div>}
      </div>}
      {session && <button className="link-button" onClick={logout}>Salir ({primerNombre(session.user.name)})</button>}
    </nav>
  </header>
}
