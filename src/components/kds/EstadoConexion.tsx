import type { KdsVista } from '../../domain/ports'

const etiquetas: Record<KdsVista['estado'], string> = {
  conectando: 'Conectando…', conectado: 'En línea', sincronizando: 'Sincronizando…', desconectado: 'Sin conexión: reintentando', error: 'Error de conexión',
}
export function EstadoConexion({ vista }: { vista: Pick<KdsVista, 'estado' | 'pendientes' | 'lastSeq' | 'error'> }) {
  return <div className={`kds-conexion ${vista.estado}`} role="status">
    <span className="punto" aria-hidden="true" /> {etiquetas[vista.estado]}
    {vista.pendientes > 0 && <strong> · {vista.pendientes} acción(es) por enviar</strong>}
    <small> · seq {vista.lastSeq}</small>
    {vista.error && <small> · {vista.error}</small>}
  </div>
}
