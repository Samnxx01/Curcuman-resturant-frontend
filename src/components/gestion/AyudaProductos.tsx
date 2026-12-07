import { Modal } from '../ui/Modal'

/** Explica el flujo de los productos de la carta y cómo se relacionan con los insumos del inventario. */
export const AyudaProductos = ({ onClose }: { onClose: () => void }) => <Modal title="Ayuda: productos" onClose={onClose}>
  <p className="ayuda">Un producto es un plato o bebida de la carta. Aquí eliges la receta con la que se prepara, para que el inventario se descuente solo.</p>
  <h3>Flujo completo</h3>
  <ol className="ayuda-lista">
    <li>La <strong>categoría</strong> es opcional (pestaña Categorías). Sin ella el producto no sale en la carta pública; en pedidos, asígnalo directamente a una estación.</li>
    <li>Registra los <strong>insumos</strong> y su existencia en <strong>Inventario</strong> (insumos, bodegas y entradas).</li>
    <li>Aquí, completa los datos del producto: categoría, nombre, descripción, precio (en centavos: 2500000 = $25.000), orden, imagen, opcionales y visibilidad.</li>
    <li>Crea la receta en <strong>Inventario → Recetas</strong> (por ejemplo «Arroz con pollo»).</li>
    <li>Aquí elígela en el campo <strong>Receta</strong>: verás cuánto cuesta un plato y para cuántos te alcanza hoy. Guarda.</li>
    <li>En <strong>Estaciones</strong>, activa en la estación que lo prepara la regla <strong>«Descuenta inventario»</strong> (y «Bloquea si no hay stock» si no quieres preparar sin insumos).</li>
  </ol>
  <h3>Cuándo se descuenta</h3>
  <ul className="ayuda-lista">
    <li>Al <strong>iniciar la preparación</strong> de una orden, se descuenta de la existencia <strong>de esa estación</strong>: cantidad del ingrediente × unidades pedidas. Conviene traspasar antes los insumos a la estación.</li>
    <li>Un producto <strong>sin receta</strong> no descuenta nada.</li>
    <li>Varios productos pueden usar la misma receta; al cambiarla, cambia para todos.</li>
  </ul>
  <h3>Otros datos</h3>
  <ul className="ayuda-lista">
    <li><strong>Adicionales:</strong> marca (check) los insumos que el cliente puede añadir al plato. Por cada uno indica <strong>cuánto descuenta</strong> del inventario (y su unidad) y el <strong>precio extra en centavos</strong> (verás su equivalente en pesos). Al pedir el plato con ese adicional, se descuenta además de la receta.</li>
    <li>Un insumo ya usado como adicional no se puede eliminar, ni su unidad. Un adicional no se repite en un producto.</li>
    <li><strong>Etiqueta NEW</strong> destaca el plato en la carta; <strong>Visible en la carta</strong> lo muestra u oculta sin borrarlo.</li>
    <li>Para ver las recetas y el cálculo necesitas permiso de inventario; sin él, el producto se guarda igual.</li>
  </ul>
</Modal>
