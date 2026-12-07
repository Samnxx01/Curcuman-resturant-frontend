import type { ReactNode } from 'react'
import { Modal } from '../ui/Modal'

export type SeccionInventario = 'existencias' | 'insumos' | 'proveedores' | 'bodegas' | 'recetas' | 'movimientos' | 'proporcionado' | 'mezclas'

const Lista = ({ children }: { children: ReactNode }) => <ul className="ayuda-lista">{children}</ul>
const Flujo = ({ pasos }: { pasos: ReactNode[] }) => <ol className="ayuda-lista">{pasos.map((paso, indice) => <li key={indice}>{paso}</li>)}</ol>

/** Explica, para cada módulo del inventario, qué hace y en qué orden se usa dentro del flujo completo. */
const contenido: Record<SeccionInventario, { titulo: string; cuerpo: ReactNode }> = {
  mezclas: {
    titulo: 'Mezclas',
    cuerpo: <>
      <p className="ayuda">Una mezcla es un insumo hecho de otros insumos: una ensalada, un aderezo, una salsa. Se arma una vez y se prepara cada vez que la produces.</p>
      <h3>El flujo</h3>
      <Flujo pasos={[
        <>En <strong>Insumos</strong>, crea cada ingrediente con su unidad (tomate en g, vinagreta en ml o l).</>,
        <>En <strong>Existencias</strong>, registra una <strong>entrada con precio</strong> de cada uno en la bodega o estación donde vas a preparar. De ahí sale el costo.</>,
        <>En <strong>Recetas → Nueva mezcla</strong>, escribe el nombre, en qué se mide y lo que lleva <strong>1 porción</strong> de cada ingrediente.</>,
        <>Arriba indica <strong>cuántas porciones vas a preparar</strong>: se multiplica solo. Revisa cantidades y costo y pulsa <strong>Guardar mezcla</strong>. Esto todavía no mueve inventario.</>,
        <>Pulsa <strong>Preparar</strong>, elige el lugar y las tandas. Salen los ingredientes y entra la mezcla con su costo; si falta algo, no se mueve nada.</>,
      ]} />
      <h3>Ejemplo: ensalada de tomate</h3>
      <table className="tabla"><thead><tr><th>Campo</th><th>Qué escribir</th></tr></thead><tbody>
        <tr><td>Se mide en</td><td>Gramo (g)</td></tr>
        <tr><td>Tomate (1 porción)</td><td>100 g</td></tr>
        <tr><td>Lechuga (1 porción)</td><td>50 g</td></tr>
        <tr><td>Vinagreta (1 porción)</td><td>20 ml (la fila ya viene en ml, aunque el insumo esté en litros)</td></tr>
        <tr><td>Porciones a preparar</td><td>15</td></tr>
        <tr><td>Se calcula solo</td><td>1,5 kg de tomate, 750 g de lechuga y 300 ml de vinagreta</td></tr>
      </tbody></table>
      <h3>Simular porciones</h3>
      <Lista>
        <li>En <strong>Ver detalle</strong> escribe cuántas porciones quieres, sin cambiar la mezcla. En el ejemplo, 50 porciones necesitan 5 kg de tomate (100 g × 50).</li>
        <li>Verás la cantidad exacta de cada insumo, lo que tienes, lo que falta y el costo. No mueve inventario.</li>
        <li>Una <strong>tanda</strong> es la cantidad de porciones con que guardaste la mezcla (15 en el ejemplo).</li>
      </Lista>
      <h3>Cuando mezclas g con ml</h3>
      <Lista>
        <li>Los ml <strong>no se suman</strong> a los gramos (no pesan lo mismo en todos los líquidos). Su costo sí se incluye.</li>
        <li>Si el peso real de la porción es otro, escríbelo en <strong>Peso de 1 porción ya lista</strong>; vacío, solo se suman los ingredientes en g.</li>
        <li>Si prefieres contar platos, mide la mezcla en <strong>Unidad (und)</strong> y escribe 1 en el peso de la porción.</li>
      </Lista>
      <h3>Después de preparar</h3>
      <Lista>
        <li>La mezcla se ve en <strong>Existencias</strong> y en <strong>Insumos</strong>, y queda en <strong>Movimientos</strong> como «Preparación».</li>
        <li>Para que se descuente al vender, en la receta añádela en <strong>Mezclas de la receta</strong> (1 porción = 150 g en el ejemplo) y elige esa receta en el producto.</li>
        <li>Cambiar la fórmula no modifica lo que ya preparaste.</li>
        <li>En una receta o en los adicionales de un producto, una mezcla admite <strong>máximo una porción</strong> (lo que rinde ÷ sus unidades).</li>
        <li>Con <strong>Ver detalle</strong> consultas la fórmula con sus costos, dónde hay stock y las veces que se preparó.</li>
      </Lista>
    </>,
  },
  proporcionado: {
    titulo: 'Proporcionado',
    cuerpo: <>
      <p className="ayuda">Calcula cuánto cuesta cada porción al dividir un insumo. Ejemplo: una pechuga de 250 g que costó $10.000, en 10 rodajas, da 25 g y $1.000 por porción.</p>
      <Flujo pasos={[
        <>Elige el <strong>insumo</strong> y escribe la <strong>cantidad</strong> que vas a porcionar (250 g).</>,
        <>Indica el <strong>número de porciones</strong> (10) o el <strong>tamaño de cada porción</strong> (25 g).</>,
        <>El <strong>costo</strong> sale del promedio de tus entradas; si no hay, o quieres usar otro, escríbelo en centavos.</>,
      ]} />
      <Lista>
        <li>Es solo un cálculo: no descuenta ni mueve inventario.</li>
        <li>Si al dividir por tamaño no sale exacto, se muestra el sobrante.</li>
      </Lista>
    </>,
  },
  insumos: {
    titulo: 'Insumos',
    cuerpo: <>
      <p className="ayuda">Los insumos son los ingredientes que se cuentan y se descuentan. Es el primer paso: sin insumos no hay existencias ni recetas.</p>
      <Flujo pasos={[
        <>Escribe el <strong>nombre</strong> (por ejemplo, Pechuga).</>,
        <>Elige la <strong>unidad de medida</strong>: es la unidad en que se cuenta el stock. Con el botón <strong>+</strong> creas o editas unidades y sus equivalencias (1 kg = 1000 g).</>,
        <>Indica el <strong>stock mínimo</strong>: debajo de ese valor la existencia se marca «Bajo el mínimo». Con 0 no hay aviso.</>,
        <>Guarda. La columna <strong>Peso / equivalencia</strong> te recuerda la equivalencia de la unidad elegida.</>,
      ]} />
      <Lista>
        <li>Un insumo con recetas, movimientos o existencia distinta de cero no se puede eliminar: desactívalo.</li>
        <li>Siguiente paso: <strong>Bodegas</strong> (si usas más de una) y <strong>Existencias</strong> para registrar la primera entrada.</li>
      </Lista>
    </>,
  },
  proveedores: {
    titulo: 'Proveedores',
    cuerpo: <>
      <p className="ayuda">Los proveedores son las personas o empresas a las que compras los insumos. Sirven para saber de dónde llegó cada entrada de mercancía.</p>
      <Flujo pasos={[
        <>Escribe el <strong>nombre</strong> del proveedor (obligatorio y único) y, si quieres, NIT, contacto, teléfono, correo y dirección.</>,
        <>Guarda. El proveedor aparece como opción en <strong>Existencias</strong> al registrar una <strong>entrada</strong>.</>,
        <>En <strong>Movimientos</strong> verás qué proveedor tuvo cada entrada.</>,
      ]} />
      <Lista>
        <li>El proveedor es obligatorio en la entrada y se elige entre los asignados a la bodega.</li>
        <li>Solo se pueden elegir proveedores <strong>activos</strong>. Un proveedor con entradas registradas no se elimina: desactívalo.</li>
        <li>Solo las entradas llevan proveedor; mermas, ajustes y traspasos no.</li>
      </Lista>
    </>,
  },
  bodegas: {
    titulo: 'Bodegas',
    cuerpo: <>
      <p className="ayuda">Las bodegas son lugares con nombre donde se guarda mercancía (cuarto frío, bodega seca…). Cada una lleva su propia existencia.</p>
      <Flujo pasos={[
        <>Elige la <strong>sucursal</strong>, escribe el <strong>nombre</strong> y, si quieres, una descripción.</>,
        <>Guarda. La bodega aparece como lugar en Existencias y en Movimientos.</>,
      ]} />
      <Lista>
        <li>No existe ninguna bodega implícita: todo lugar de almacenamiento es una bodega que creas aquí (o una estación).</li>
        <li><strong>Proveedores que la surten</strong>: al registrar una entrada a esa bodega, el selector de Proveedor muestra solo los activos asignados a ella; sin ninguno asignado, la bodega no puede recibir entradas. Un proveedor asignado a una bodega no se elimina: quítalo de ella o desactívalo.</li>
        <li>El nombre no se repite dentro de la misma sucursal, y una bodega solo sirve para su sucursal.</li>
        <li>Una bodega con movimientos o con existencia no se elimina: desactívala para dejar de usarla.</li>
        <li>Para pasar mercancía de una bodega a otra o a una estación, usa un <strong>traspaso</strong> en Existencias.</li>
      </Lista>
    </>,
  },
  existencias: {
    titulo: 'Existencias',
    cuerpo: <>
      <p className="ayuda">Aquí ves cuánto hay de cada insumo en cada lugar (bodegas y estaciones) y registras todo lo que entra, sale o se mueve.</p>
      <Flujo pasos={[
        <>Elige la <strong>sucursal</strong>, el <strong>tipo</strong> de movimiento, el <strong>insumo</strong> y el <strong>lugar</strong> (en una entrada, también el <strong>proveedor</strong>). Verás el <strong>disponible</strong> de ese lugar.</>,
        <>En salidas, ajustes y traspasos escribe la <strong>cantidad</strong> (en la unidad de stock del insumo o en otra compatible, como g y kg: se convierte sola).</>,
        <>En una <strong>entrada</strong> la cantidad son las <strong>unidades que entran</strong> (bultos, paquetes, piezas) e indicas el <strong>peso de cada una</strong>, en la unidad pequeña de su medida (gramos aunque el insumo esté en kg; ml aunque esté en l). Las cantidades se muestran convertidas según tus equivalencias: 600 ml mientras no completen un litro, y 1,5 l cuando lo pasan (igual con g y kg). Si el insumo se mide en peso (g, kg), entran unidades × peso; si se cuenta por piezas, entran las piezas.</>,
        <>Escribe el <strong>precio de cada unidad</strong> en centavos. Se paga precio × unidades: 10 unidades a $2.500 son $25.000. Con varias compras se promedia, y lo que sale (consumo, merma, traspaso) resta su parte en proporción.</>,
        <>Pulsa <strong>Registrar</strong>. La tabla se actualiza y el movimiento queda en el historial.</>,
      ]} />
      <h3>Tipos de movimiento</h3>
      <p className="ayuda">Los tipos son un catálogo tuyo: con el botón <strong>+</strong> junto a «Tipo» creas, editas o eliminas tipos. Cada uno tiene un <strong>efecto</strong>:</p>
      <Lista>
        <li><strong>Entrada:</strong> suma mercancía (compra, producción). Exige proveedor, unidades, peso y precio de cada una.</li>
        <li><strong>Salida:</strong> resta (merma, devolución…). No puede superar lo disponible.</li>
        <li><strong>Ajuste:</strong> escribes la cantidad que contaste y la existencia queda en ese valor; la diferencia queda en el historial.</li>
        <li><strong>Traspaso:</strong> mueve de un lugar a otro («Sale de» y «Llega a»). No puede superar lo disponible y los dos lugares deben ser distintos.</li>
      </Lista>
      <Lista>
        <li>El tipo de <strong>descuento automático</strong> (el que usan las estaciones al preparar) no se ofrece al registrar ni se elimina.</li>
        <li>Un tipo ya usado en movimientos no se elimina ni cambia de clave: desactívalo.</li>
      </Lista>
      <Lista>
        <li>Si reintentas por un fallo de red no se duplica el movimiento.</li>
        <li>La existencia no se edita a mano: solo cambia con movimientos.</li>
      </Lista>
    </>,
  },
  recetas: {
    titulo: 'Recetas',
    cuerpo: <>
      <p className="ayuda">La receta dice qué lleva <strong>un plato</strong> y para cuántos te alcanza lo que tienes. Los productos la eligen y así el inventario se descuenta solo.</p>
      <Flujo pasos={[
        <>Escribe el <strong>nombre</strong> de la receta y, si quieres, cómo se prepara.</>,
        <>Agrega los <strong>ingredientes</strong>: insumo, cantidad por unidad vendida y su unidad (puede ser g aunque el insumo esté en kg: se convierte).</>,
        <>Si quieres, indica <strong>cuántos platos</strong> quieres poder preparar: verás qué ingrediente alcanza y cuál hay que comprar o preparar.</>,
        <>Guarda la receta.</>,
        <>En <strong>Gestión de la carta → Productos</strong>, elige la receta en el producto.</>,
        <>En <strong>Estaciones</strong>, marca en la estación que prepara ese producto la regla <strong>«Descuenta inventario»</strong>. Con <strong>«Bloquea si no hay stock»</strong> no se podrá iniciar la preparación sin insumos suficientes.</>,
      ]} />
      <h3>Cómo se calcula «alcanza para»</h3>
      <Lista>
        <li>Por cada ingrediente: lo que hay ÷ lo que lleva un plato. Ejemplo: 2 kg de pollo ÷ 100 g = 20 platos.</li>
        <li>El resultado es el del ingrediente <strong>más escaso</strong>.</li>
        <li>De una mezcla cuenta lo que ya está <strong>preparado</strong>.</li>
        <li>Cuenta bodegas y estaciones, y no aparta nada: dos recetas que usan el mismo pollo cuentan el mismo stock.</li>
      </Lista>
      <h3>Mezclas</h3>
      <Lista>
        <li>Una <strong>mezcla</strong> es un insumo hecho de otros. Con <strong>Nueva mezcla</strong> eliges sus insumos y gramaje, cuánto resulta y en cuántas unidades se reparte; verás el costo. Guardar no mueve inventario.</li>
        <li>Con <strong>Preparar</strong> eliges la bodega o estación y las tandas: salen los insumos y entra la mezcla con el costo de lo gastado. Si falta algo, no se prepara nada.</li>
        <li>Las mezclas se guardan aparte y en la receta se añaden en <strong>Mezclas de la receta</strong>, por porciones. En <strong>Insumos</strong> aparecen para poder tener stock, adicionales y traspasos.</li>
      </Lista>
      <h3>Cuándo se descuenta</h3>
      <Lista>
        <li>Al <strong>iniciar la preparación</strong> de una orden en esa estación, se descuenta de la existencia <strong>de esa estación</strong> (cantidad de la receta × unidades del pedido). Por eso conviene traspasar antes los insumos a la estación.</li>
        <li>Se descuenta una sola vez por orden, aunque se reintente.</li>
        <li>Sin receta, o sin la regla en la estación, el producto no descuenta nada.</li>
        <li>Cada descuento queda en <strong>Movimientos</strong> como «Consumo».</li>
      </Lista>
    </>,
  },
  movimientos: {
    titulo: 'Movimientos',
    cuerpo: <>
      <p className="ayuda">Es el historial (kárdex) de todo lo que ha pasado con el inventario. Solo se consulta: no se edita ni se borra.</p>
      <Lista>
        <li>Cada fila muestra fecha, tipo, insumo, lugar, cantidad (con signo), el <strong>saldo</strong> resultante en ese lugar y el peso del movimiento.</li>
        <li>Se ven los últimos 500 movimientos, del más reciente al más antiguo.</li>
        <li>Las entradas, mermas, ajustes y traspasos los registras en <strong>Existencias</strong>; los <strong>consumos</strong> los genera el sistema al iniciar una preparación.</li>
        <li>Si te equivocaste, no se corrige la fila: se registra otro movimiento (por ejemplo, un ajuste a la cantidad real) y ambos quedan en el historial.</li>
      </Lista>
    </>,
  },
}

export const AyudaInventario = ({ seccion, onClose }: { seccion: SeccionInventario; onClose: () => void }) =>
  <Modal title={`Ayuda: ${contenido[seccion].titulo}`} onClose={onClose}>{contenido[seccion].cuerpo}</Modal>
