import type { CSSProperties } from 'react'
import { useCorporativo } from '../../hooks/useCorporativo'
import type { DisenoPrecarga } from '../../domain/corporativo'

/** Indicador de carga: su diseño (tipo, colores, tamaño y texto) se parametriza en la identidad corporativa. */
export function Preloader({ texto, diseno }: { texto?: string; diseno?: DisenoPrecarga }) {
  const config = useCorporativo().precarga
  const d = diseno ?? config
  const estilo = { '--pl-color': d.color, '--pl-fondo': d.colorFondo, '--pl-size': `${d.tamano}px` } as CSSProperties
  const leyenda = texto ?? d.texto
  return <div className="preloader" role="status" aria-live="polite" style={estilo}>
    <span className={`pl pl-${d.tipo}`} aria-hidden="true"><i /><i /><i /></span>
    {d.mostrarTexto && leyenda && <span>{leyenda}</span>}
  </div>
}
