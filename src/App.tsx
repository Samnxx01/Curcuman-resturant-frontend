import { Preloader } from './components/ui/Preloader'
import { Header } from './components/Header'
import { ToastHost } from './components/ToastHost'
import { renderScreen } from './app/screens'
import { useApp } from './hooks/useApp'
import { textoPie } from './domain/corporativo'
import { useCargarCorporativo, useCorporativo } from './hooks/useCorporativo'
import './App.css'
import './responsive.css'
import { ConfirmacionHost } from './components/ui/ConfirmacionHost'

function App() {
  const app = useApp()
  useCargarCorporativo()
  const corp = useCorporativo()
  const { route, go } = app
  return <>
    <Header path={route.path} session={app.session} links={app.links} go={go} logout={app.logout} />
    <main className="contenido">
      {route.screen ? renderScreen(route.screen, app)
        : app.cargandoRutas ? <Preloader texto="Cargando la vista…" />
        : <p className="estado">Esta página no existe. <a href="/" onClick={event => { event.preventDefault(); go('/') }}>Ver la carta</a></p>}
    </main>
    <ToastHost />
    <ConfirmacionHost />
    <footer className="site-footer">
      {corp.redes.length > 0 && <nav className="redes" aria-label="Redes sociales">{corp.redes.map(red => <a key={red.url} href={red.url} target="_blank" rel="noopener noreferrer">{red.nombre}</a>)}</nav>}
      {textoPie(corp)}
    </footer>
  </>
}
export default App
