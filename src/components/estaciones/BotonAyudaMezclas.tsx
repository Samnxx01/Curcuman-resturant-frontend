import { useToggle } from '../../hooks/useToggle'
import { AyudaInventario } from './AyudaInventario'

/** Botón «?» con la explicación del flujo de las mezclas. */
export function BotonAyudaMezclas() {
  const ayuda = useToggle()
  return <>
    <button type="button" className="mas" aria-label="Ayuda sobre las mezclas" title="Ayuda: cómo funcionan las mezclas" onClick={ayuda.open}>?</button>
    {ayuda.on && <AyudaInventario seccion="mezclas" onClose={ayuda.close} />}
  </>
}
