import { useRef, useState } from 'react'
import { useServices } from '../context/services'
import { pathOf, navLinks, withPreview } from '../domain/routes'
import { destinoValido, destinosDe, opcionesDestino } from '../domain/redirects'
import { useRouteTable } from './useRouteTable'
import { useRouter } from './useRouter'
import { useNotifier } from './useToasts'
import { useSession } from './useSession'
import type { Session } from '../domain/models'

/** Compone sesión + rutas + navegación y define qué ocurre tras iniciar/cerrar sesión o registrarse. */
export function useApp() {
  const notifier = useNotifier()
  const { preview } = useServices()
  const { session, signIn, signOut } = useSession()
  const { table, cargando } = useRouteTable(session?.accessToken)
  const { route, go } = useRouter(table, Boolean(session))
  const [registeredEmail, setRegisteredEmail] = useState('')
  // Ruta con la que se abrió la pestaña: si era privada (o aún desconocida), se vuelve a ella al iniciar sesión.
  const pedida = useRef(window.location.pathname)
  return {
    session, route, go, registeredEmail, cargandoRutas: cargando, links: navLinks(table, Boolean(session)),
    login: (next: Session) => { signIn(next); notifier.show('ok', 'Sesión iniciada'); const entrada = table.find(item => item.path === pedida.current)
      const volver = pedida.current !== '/' && (!entrada || entrada.access === 'private') ? pedida.current : null
      pedida.current = '/'
      go(volver ?? destinoValido(table, destinosDe(next).login, pathOf(table, 'GestionPage'))) },
    logout: () => { const destino = destinoValido(table, destinosDe(session).logout, pathOf(table, 'LoginPage')); signOut(); notifier.show('info', 'Sesión cerrada'); go(destino) },
    registered: (email: string) => { setRegisteredEmail(email); notifier.show('ok', 'Cuenta creada. Ya puedes iniciar sesión'); go(pathOf(table, 'LoginPage')) },
    /** Abre una ruta en otra pestaña; la nueva pestaña hereda la sesión de esta. */
    openTab: (path: string) => { window.open(withPreview(path, preview.token()), '_blank') },
    registerPath: pathOf(table, 'RegisterPage'), cartaPath: pathOf(table, 'VitrinaPage'), kdsPath: pathOf(table, 'KdsPage'), destinos: opcionesDestino(table), loginPath: pathOf(table, 'LoginPage'),
  }
}
