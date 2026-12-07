import type { Modalidad } from '../domain/models'

/** Primera pantalla de la carta: un botón por cada modalidad de compra parametrizada. */
export const ModalidadEntrada = ({ modalidades, onElegir }: { modalidades: Modalidad[]; onElegir: (modalidad: Modalidad) => void }) => <section className="modalidad" aria-labelledby="modalidad-titulo">
  <h2 id="modalidad-titulo">¿Cómo quieres tu pedido?</h2>
  <div className="modalidad-opciones">
    {modalidades.map(item => <button key={item.id} type="button" className="modalidad-boton" onClick={() => onElegir(item)}>
      <strong>{item.titulo}</strong>{item.detalle && <span>{item.detalle}</span>}</button>)}
  </div>
</section>

/** Recordatorio visible de la modalidad elegida, con opción de cambiarla. */
export const ModalidadElegida = ({ modalidad, onCambiar }: { modalidad: Modalidad; onCambiar: () => void }) => <p className="modalidad-elegida" role="status">
  Tu pedido es para: <strong>{modalidad.titulo}</strong> <button type="button" className="enlace" onClick={onCambiar}>Cambiar</button></p>
