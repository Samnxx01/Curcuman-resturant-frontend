import { useState } from 'react'
import { colorNivel, nivelTiempo, segundosDesde, transicionesDisponibles } from '../../domain/estaciones'
import type { ColaPaquete, EstadoFlujo, OrdenKds, TransicionFlujo } from '../../domain/estaciones'
import { Timer } from './Timer'
import { SelectField, TextField } from '../ui/fields'

interface Props {
  orden: OrdenKds; paquete: ColaPaquete; ahora: number; offsetMs: number; nombres: Record<string, string>
  onTransicion: (orden: OrdenKds, aEstado: string, extra: { motivo?: string; evidenciaUrl?: string }) => void; onReasignar: (orden: OrdenKds) => void
}
interface Destino { transicion: TransicionFlujo | null; destino: EstadoFlujo }

/** Pide el motivo y/o la evidencia que la transición exige antes de enviarla. */
function TransicionForm({ destino, motivos, pideMotivo, pideEvidencia, onEnviar, onCancelar }: {
  destino: EstadoFlujo; motivos: string[]; pideMotivo: boolean; pideEvidencia: boolean
  onEnviar: (extra: { motivo?: string; evidenciaUrl?: string }) => void; onCancelar: () => void
}) {
  const [motivo, setMotivo] = useState('')
  const [url, setUrl] = useState('')
  const valido = (!pideMotivo || motivo.trim() !== '') && (!pideEvidencia || /^(https?:\/\/|\/)\S+$/.test(url))
  return <form className="kds-form" onSubmit={event => { event.preventDefault(); if (valido) onEnviar({ ...(pideMotivo ? { motivo: motivo.trim() } : {}), ...(pideEvidencia ? { evidenciaUrl: url } : {}) }) }}>
    {pideMotivo && (motivos.length > 0
      ? <SelectField label="Motivo" value={motivo} onChange={event => setMotivo(event.target.value)}><option value="">Elige un motivo</option>{motivos.map(item => <option key={item}>{item}</option>)}</SelectField>
      : <TextField label="Motivo" value={motivo} maxLength={300} onChange={event => setMotivo(event.target.value)} />)}
    {pideEvidencia && <TextField label="URL de la foto" type="url" value={url} maxLength={500} onChange={event => setUrl(event.target.value)} />}
    <div className="actions"><button className="primary" type="submit" disabled={!valido}>Confirmar: {destino.etiqueta}</button>
      <button className="secondary" type="button" onClick={onCancelar}>Cancelar</button></div>
  </form>
}

/** Ticket de una orden: todo (colores, umbrales, acciones) sale de la configuración de la estación. */
export function TicketCard({ orden, paquete, ahora, offsetMs, nombres, onTransicion, onReasignar }: Props) {
  const { estacion } = paquete
  const [eligiendo, setEligiendo] = useState<Destino | null>(null)
  const transcurrido = segundosDesde(orden.creadoEn, ahora, offsetMs)
  const nivel = nivelTiempo(transcurrido, estacion)
  const color = colorNivel(nivel, estacion.pantalla)
  const comprometida = orden.horaEntregaComprometida
  const restanteEntrega = comprometida ? (Date.parse(comprometida) - (ahora + offsetMs)) / 1000 : null
  const acciones = transicionesDisponibles(orden, paquete)
  const exigencias = (item: Destino) => ({
    motivo: Boolean(item.transicion?.requiereMotivo || item.destino.esRechazo),
    evidencia: Boolean(item.transicion?.requiereEvidencia || (estacion.requiereFoto && item.destino.esFinal)) && orden.evidencias.length === 0,
  })
  const elegir = (item: Destino) => {
    const { motivo, evidencia } = exigencias(item)
    if (motivo || evidencia) setEligiendo(item); else onTransicion(orden, item.destino.id, {})
  }
  return <article className={`kds-ticket nivel-${nivel}`} style={{ borderColor: color }} aria-label={`Pedido ${orden.numeroPedido}`}>
    <header>
      <h3>#{orden.numeroPedido}</h3>
      {orden.prioridad > 0 && <span className="kds-prioridad" title="Prioridad">P{orden.prioridad}</span>}
      <Timer transcurridoSeg={transcurrido} limiteSeg={estacion.tiempoMaximoSeg} color={color} etiqueta="Tiempo transcurrido" />
    </header>
    <p className="kds-estado"><span className="chip" style={{ background: orden.estado?.color }}>{orden.estado?.etiqueta ?? '—'}</span>
      <small>{orden.responsable ? `Responsable: ${nombres[orden.responsable] ?? 'asignado'}` : 'Sin responsable'}</small></p>
    {restanteEntrega !== null && <p className="kds-entrega">Entrega comprometida: {new Date(comprometida as string).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
      {' '}({restanteEntrega >= 0 ? `faltan ${Math.ceil(restanteEntrega / 60)} min` : `retraso ${Math.ceil(-restanteEntrega / 60)} min`})</p>}
    <ul className="kds-items">{orden.items.map((item, index) => <li key={`${item.nombre}-${index}`}>
      <strong>{item.cantidad}×</strong> {item.nombre}
      {item.modificaciones && <em className="kds-mod"> {item.modificaciones}</em>}
      {item.adicionales?.map(adicional => <em key={adicional.idInsumo} className="kds-mod"> + {adicional.nombre}</em>)}
      {item.observaciones && <small className="kds-obs"> Nota: {item.observaciones}</small>}
      {item.restriccionesAlimentarias.length > 0 && <small className="kds-alergia"> ⚠ {item.restriccionesAlimentarias.join(', ')}</small>}
    </li>)}</ul>
    {eligiendo ? <TransicionForm destino={eligiendo.destino} motivos={estacion.motivosRechazo} pideMotivo={exigencias(eligiendo).motivo} pideEvidencia={exigencias(eligiendo).evidencia}
      onEnviar={extra => { onTransicion(orden, eligiendo.destino.id, extra); setEligiendo(null) }} onCancelar={() => setEligiendo(null)} />
      : <div className="actions">
        {acciones.map(item => <button key={item.destino.id} type="button" className={item.destino.esRechazo ? 'danger' : 'primary'} onClick={() => elegir(item)}>{item.destino.etiqueta}</button>)}
        <button type="button" className="secondary" onClick={() => onReasignar(orden)}>Reasignar</button>
      </div>}
  </article>
}
