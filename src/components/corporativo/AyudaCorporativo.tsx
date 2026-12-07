import { Modal } from '../ui/Modal'

/** Explica qué se puede parametrizar en la identidad corporativa y cómo se aplica. */
export const AyudaCorporativo = ({ onClose }: { onClose: () => void }) => <Modal title="Ayuda: identidad corporativa" onClose={onClose}>
  <p className="ayuda">Aquí defines cómo se ve y cómo se llama tu negocio. Mientras no guardes nada se usa el diseño original. La vista previa de la derecha se actualiza al instante; los cambios se aplican a toda la aplicación al pulsar <strong>Guardar</strong>.</p>
  <h3>Datos</h3>
  <ul className="ayuda-lista">
    <li><strong>Nombre comercial</strong> y <strong>eslogan</strong> salen en el encabezado, el pie de página y el título de la pestaña del navegador.</li>
    <li>El <strong>texto del pie de página</strong> es editable y admite variables como <code>{'{anio}'}</code>, <code>{'{nombre}'}</code> o <code>{'{nit}'}</code>. El <strong>año del pie</strong> es automático (año actual de tu zona horaria) mientras no escribas uno; si lo escribes, se usa ese hasta que lo cambies.</li>
    <li>La <strong>zona horaria de la empresa</strong> decide qué día es «hoy» para el menú del día, en el backend y en los formularios.</li>
    <li>Razón social, NIT, teléfono, correo, dirección y sitio web quedan guardados como datos de la empresa.</li>
  </ul>
  <h3>Colores</h3>
  <ul className="ayuda-lista">
    <li>Cada color tiene selector y campo de texto con formato <code>#RRGGBB</code> (por ejemplo <code>#d9a82e</code>).</li>
    <li>Cambian toda la interfaz: fondo, tarjetas, textos, bordes, color principal, errores y éxito.</li>
  </ul>
  <h3>Logo</h3>
  <ul className="ayuda-lista">
    <li>Usa un <strong>monograma</strong> de hasta 4 letras o una <strong>imagen</strong>: súbela desde tu equipo o pega su URL (<code>https://…</code> o <code>/logo.png</code>).</li>
    <li>Elige forma (círculo, cuadrado, redondeado o sin marco), tamaño, grosor del borde, tipografía y colores.</li>
    <li>Puedes ocultar el nombre y dejar solo el logo.</li>
  </ul>
  <h3>Precarga</h3>
  <ul className="ayuda-lista">
    <li>Es el indicador que se ve mientras una vista o una tabla se cargan.</li>
    <li>Elige la animación (círculo, puntos, barra o pulso), su tamaño, colores y el texto, que puedes ocultar.</li>
  </ul>
  <h3>Responsive</h3>
  <ul className="ayuda-lista">
    <li>Define desde qué ancho de pantalla (en píxeles) empieza cada dispositivo: móvil, tableta, monitor, monitor grande, televisor y 4K. Deben ir de menor a mayor.</li>
    <li>La <strong>escala</strong> agranda o reduce toda la interfaz (100 % = tamaño normal); el <strong>ancho máximo</strong> limita cuánto se estira el contenido.</li>
    <li>En pantallas táctiles puedes fijar el tamaño mínimo de botones y campos, y decidir si los modales ocupan toda la pantalla en el móvil.</li>
  </ul>
  <h3>Otros detalles</h3>
  <ul className="ayuda-lista">
    <li><strong>Restablecer diseño</strong> vuelve a los valores originales de colores, logo, precarga y responsive, y conserva el nombre y el eslogan. No se guarda hasta que pulses Guardar.</li>
    <li>Necesitas los permisos <code>corporativo:read</code> para ver y <code>corporativo:create</code> / <code>corporativo:update</code> para guardar.</li>
    <li>Es un único registro para toda la empresa: lo que guardes lo ven todos los usuarios.</li>
  </ul>
</Modal>
