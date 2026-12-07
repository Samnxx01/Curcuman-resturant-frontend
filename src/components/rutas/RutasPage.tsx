import { RutasPanel } from './RutasPanel'

/** Pantalla propia (navbar) para parametrizar las rutas dinámicas; no pertenece a la gestión de la carta. */
export const RutasPage = ({ token, go, openTab }: { token: string; go: (path: string, vistaPrevia?: boolean) => void; openTab: (path: string) => void }) => <div className="gestion">
  <h1 className="titulo">Rutas de la aplicación</h1>
  <p className="ayuda">Necesitas permisos de administración (<code>rutasseguridad</code>) para guardar cambios.</p>
  <RutasPanel token={token} go={go} openTab={openTab} />
</div>
