import { useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { useDialog } from '../../hooks/useDialog'

type Props = { title: string; onClose: () => void; children: ReactNode; actions?: ReactNode; className?: string }
/** ¿El puntero está en el fondo oscuro, fuera del recuadro? (la barra de desplazamiento del diálogo cuenta como dentro). */
const enElFondo = (event: MouseEvent<HTMLDialogElement>) => {
  const caja = event.currentTarget.getBoundingClientRect()
  const fuera = event.clientX < caja.left || event.clientX > caja.right || event.clientY < caja.top || event.clientY > caja.bottom
  return event.target === event.currentTarget && fuera
}
export function Modal({ title, onClose, children, actions, className }: Props) {
  const ref = useDialog(onClose)
  // Solo cierra un clic que empieza y termina en el fondo: así seleccionar texto de un campo y soltar el botón fuera del modal no lo cierra.
  const empezoEnElFondo = useRef(false)
  return <dialog ref={ref} className={className ? `modal ${className}` : 'modal'} aria-label={title}
    onMouseDown={event => { empezoEnElFondo.current = enElFondo(event) }}
    onClick={event => { if (empezoEnElFondo.current && enElFondo(event)) onClose(); empezoEnElFondo.current = false }}>
    <div className="modal-head"><h2>{title}</h2><div className="actions">{actions}<button type="button" className="secondary" onClick={onClose} aria-label="Cerrar">✕</button></div></div>
    <div className="modal-body">{children}</div>
  </dialog>
}
