import type { CSSProperties } from 'react'
import type { EstiloLogo } from '../../domain/corporativo'

const radio: Record<EstiloLogo['forma'], string> = { circulo: '50%', cuadrado: '0', redondeado: '22%', sinMarco: '0' }
/** Marca del logo (monograma o imagen) con la forma, tamaño y colores configurados. */
export function LogoMarca({ logo }: { logo: EstiloLogo }) {
  const sinMarco = logo.forma === 'sinMarco'
  const estilo: CSSProperties = {
    width: logo.tamano, height: logo.tamano, borderRadius: radio[logo.forma], fontSize: logo.tamano * 0.45,
    color: logo.colorTexto, background: sinMarco ? 'transparent' : logo.colorFondo,
    border: sinMarco ? 'none' : `${logo.grosorBorde}px solid ${logo.colorBorde}`,
    fontFamily: logo.tipografia === 'display' ? 'var(--display)' : 'var(--body)',
  }
  return <span className="brand-mark" style={estilo} aria-hidden="true">
    {logo.imagen ? <img src={logo.imagen} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: radio[logo.forma] }} /> : logo.texto}
  </span>
}
