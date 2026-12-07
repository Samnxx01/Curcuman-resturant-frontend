import { Modal } from '../ui/Modal'

/** Explica cómo se relacionan usuarios, roles y acciones, y cómo se validan los permisos. */
export const AyudaRoles = ({ onClose }: { onClose: () => void }) => <Modal title="Ayuda: roles y permisos" onClose={onClose}>
  <h3>Cómo se relacionan</h3>
  <p className="ayuda">Un <strong>usuario</strong> tiene uno o varios <strong>roles</strong>, y cada rol tiene las <strong>acciones</strong> que permite. Los usuarios se asignan a roles con el botón “Usuarios y roles”.</p>
  <h3>Acciones</h3>
  <ul className="ayuda-lista">
    <li>Una acción es un <strong>recurso</strong> + una <strong>operación</strong>, por ejemplo <code>roles:read</code>. Su código se arma solo.</li>
    <li>El botón <strong>+</strong> crea acciones; dentro de él, otro <strong>+</strong> crea recursos u operaciones nuevos.</li>
    <li>No se permiten duplicados: si el recurso, la operación o la acción ya existen, te avisa.</li>
    <li>Operaciones habituales: <code>read</code> (ver), <code>create</code> (crear), <code>update</code> (editar), <code>delete</code> (eliminar).</li>
  </ul>
  <h3>Cómo se validan los permisos</h3>
  <ul className="ayuda-lista">
    <li>Al hacer algo, el servidor revisa si alguno de tus roles tiene esa acción. Si no, responde “No tienes permiso” e indica cuál falta.</li>
    <li><code>security:manage</code> concede todos los permisos.</li>
    <li>Para conceder acciones a un rol necesitas el permiso <code>roles:update</code>. Si no lo tienes, el sistema responde que no tienes permisos.</li>
    <li>Un rol marcado como <strong>Superusuario</strong> puede conceder cualquier permiso, igual que <code>security:manage</code>.</li>
    <li>Nombres alternos: <code>rutas</code> vale como <code>rutasseguridad</code>, y <code>patch</code> como <code>update</code>.</li>
    <li>Leer roles también permite ver las listas que esta pantalla necesita (acciones, recursos y operaciones).</li>
  </ul>
  <h3>Otros detalles</h3>
  <ul className="ayuda-lista">
    <li>Las cuentas nuevas desde “Crear cuenta” reciben el rol del <strong>rol corporativo marcado “Por defecto”</strong> (por ejemplo Cliente), que nace sin acciones: asígnale las que quieras. Los roles corporativos se administran en <strong>Usuarios y roles → Roles corporativos</strong>.</li>
    <li>Los catálogos de <strong>Recurso</strong> y <strong>Operación</strong> se editan o eliminan con el botón ✎ junto a cada uno; no se pueden borrar si ya los usan acciones.</li>
    <li>Los permisos nuevos se sincronizan solos al iniciar el servidor. El <strong>superusuario</strong> nunca se asigna solo: es el rol que marques con esa casilla (y el rol del primer usuario de una instalación vacía).</li>
    <li>Las listas se actualizan en vivo cuando otra persona hace cambios.</li>
    <li>Un rol relacionado con usuarios no se puede eliminar hasta retirarle sus usuarios.</li>
  </ul>
</Modal>
