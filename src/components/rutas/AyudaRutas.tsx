import { Modal } from '../ui/Modal'

/** Explica los tipos de acceso y cuándo aparece una ruta en el navbar. */
export const AyudaRutas = ({ onClose }: { onClose: () => void }) => <Modal title="Ayuda: rutas y navbar" onClose={onClose}>
  <h3>Tipos de acceso</h3>
  <ul className="ayuda-lista">
    <li><strong>Pública:</strong> solo visitantes sin sesión (login, registro).</li>
    <li><strong>Híbrida:</strong> todos, con o sin sesión; nunca redirige.</li>
    <li><strong>Privada:</strong> exige iniciar sesión.</li>
  </ul>
  <p className="ayuda">Puedes marcar varios tipos: <strong>Pública + Privada</strong> equivale a <strong>Híbrida</strong>.</p>
  <h3>¿Quién la ve en el navbar?</h3>
  <ul className="ayuda-lista">
    <li><span className="alcance todos">Navbar: todos</span> Híbrida (o Pública + Privada).</li>
    <li><span className="alcance visitantes">Navbar: solo visitantes</span> Solo Pública.</li>
    <li><span className="alcance sesion">Navbar: solo con sesión</span> Solo Privada.</li>
    <li><span className="alcance oculta">No aparece en el navbar</span> Casilla “Mostrar en el menú” desmarcada; igual se abre por su URL.</li>
  </ul>
  <h3>Otros detalles</h3>
  <ul className="ayuda-lista">
    <li>Una ruta activa reemplaza la ruta por defecto de su componente. Desactívala para volver a la ruta por defecto.</li>
    <li>Si el componente aún no existe en el frontend, la ruta mostrará un aviso de “componente pendiente” hasta que lo crees y lo registres en <code>app/screens.tsx</code>.</li>
    <li>Si no ves tipos de acceso, ejecuta <code>npm run bootstrap</code> en el backend.</li>
  </ul>
</Modal>
