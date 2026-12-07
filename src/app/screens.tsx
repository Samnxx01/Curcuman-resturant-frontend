import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { Preloader } from '../components/ui/Preloader'
import { EstacionesPage, Gestion, InventarioPanel, KdsPage, LoginPage, RegisterPage, RolesPage, RutasPage, Vitrina } from './lazyScreens'
import { ComponentePendiente } from '../components/ComponentePendiente'
import { isScreenId } from '../domain/routes'
import type { DestinoOpcion } from '../domain/redirects'
import type { ScreenId } from '../domain/routes'
import type { Session } from '../domain/models'

export interface ScreenContext {
  route: { path: string }; session: Session | null; registeredEmail: string; loginPath: string; registerPath: string; cartaPath: string; kdsPath: string; destinos: DestinoOpcion[]; openTab: (path: string) => void
  go: (path: string, vistaPrevia?: boolean) => void; login: (session: Session) => void; registered: (email: string) => void
}
/** Componente por pantalla: es el vocabulario del campo "componente" de las rutas dinámicas. */
export const screens: Record<ScreenId, (context: ScreenContext) => ReactNode> = {
  VitrinaPage: () => <Vitrina />,
  LoginPage: ({ go, login, registeredEmail, registerPath }) => <LoginPage go={go} onLogin={login} initialEmail={registeredEmail} registerPath={registerPath} />,
  RegisterPage: ({ go, registered, loginPath }) => <RegisterPage go={go} onRegistered={registered} loginPath={loginPath} />,
  GestionPage: ({ session, go, cartaPath, openTab }) => session && <Gestion token={session.accessToken} onView={nueva => (nueva ? openTab(cartaPath) : go(cartaPath))} />,
  RolesPage: ({ session, destinos }) => session && <RolesPage token={session.accessToken} destinos={destinos} />,
  RutasPage: ({ session, go, openTab }) => session && <RutasPage token={session.accessToken} go={go} openTab={openTab} />,
  EstacionesPage: ({ session }) => session && <EstacionesPage token={session.accessToken} />,
  InventarioPanel: ({ session }) => session && <InventarioPanel token={session.accessToken} titulo />,
  KdsPage: ({ session, route, go, kdsPath }) => session && <KdsPage token={session.accessToken} basePath={kdsPath} path={route.path} go={go} />,
}

/** Renderiza la pantalla registrada o, si el componente aún no existe, un aviso de pendiente. */
export const renderScreen = (name: string, context: ScreenContext): ReactNode =>
  isScreenId(name)
    ? <Suspense key={name} fallback={<Preloader texto="Cargando la vista…" />}>{screens[name](context)}</Suspense>
    : <ComponentePendiente nombre={name} />
