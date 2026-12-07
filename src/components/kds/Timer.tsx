import { formatoDuracion } from '../../domain/estaciones'

/** Reloj de un ticket: tiempo transcurrido y, si hay límite, el restante (negativo = retraso). */
export function Timer({ transcurridoSeg, limiteSeg, color, etiqueta }: { transcurridoSeg: number; limiteSeg: number; color: string; etiqueta: string }) {
  return <span className="kds-timer" style={{ color, borderColor: color }} role="timer" aria-label={`${etiqueta}: ${formatoDuracion(transcurridoSeg)}`}>
    {formatoDuracion(transcurridoSeg)}{limiteSeg > 0 && <small> / resta {formatoDuracion(limiteSeg - transcurridoSeg)}</small>}
  </span>
}
