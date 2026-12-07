/** Tipos y reglas puras del motor de estaciones y del KDS. Nada de nombres de estaciones o estados: todo viene de la configuración. */
export type EntidadEstacion = 'sucursales' | 'estadosflujo' | 'transiciones' | 'reglasestacion' | 'estaciones' | 'pedidos'
/** La clave interna (recurso de permisos) puede diferir de la URL pública. */
export const urlEntidad = (entity: EntidadEstacion) => (entity === 'estadosflujo' ? 'estados-flujo' : entity)

export interface Sucursal { id: string; nombre: string; direccion: string; zonaHoraria: string; estado: boolean }
export interface EstadoFlujo {
  id: string; idSucursal: string; idEstacion: string | null; clave: string; etiqueta: string; color: string; orden: number
  esInicial: boolean; esFinal: boolean; esRechazo: boolean; bloqueaDespacho: boolean; estado: boolean
}
export interface Condicion { campo: 'prioridad' | 'version' | 'aprobaciones' | 'items'; operador: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte'; valor: number }
export interface TransicionFlujo {
  id: string; idSucursal: string; idEstacion: string | null; desde: string; hasta: string; modo?: 'automatica' | 'manual'
  roles: string[]; requiereEvidencia: boolean; requiereMotivo: boolean; condiciones: Condicion[]; estado: boolean
}
/** Regla del catálogo: el `efecto` es la bandera que entiende el motor; la etiqueta y la descripción son datos de la empresa. */
export type EfectoRegla = 'obligatoria' | 'esDespacho' | 'descuentaInventario' | 'bloqueaSinStock' | 'confirmaRecepcion'
export const EFECTOS_REGLA: Record<EfectoRegla, string> = {
  confirmaRecepcion: 'Confirma la recepción antes de iniciar cocina y otras estaciones',
  obligatoria: 'Bloquea el despacho hasta que la estación termine', esDespacho: 'Marca la estación de despacho (salida del pedido)',
  descuentaInventario: 'Al iniciar la preparación descuenta los insumos de la receta', bloqueaSinStock: 'Impide iniciar la preparación si faltan insumos',
}
export interface ReglaEstacion { id: string; clave: string; etiqueta: string; descripcion: string; efecto: EfectoRegla; porDefecto: boolean; estado: boolean }
export interface Horario { dia: number; desde: string; hasta: string }
export interface Dependencia { idEstacion: string; tipo: 'finalizacion' | 'inicio' }
export interface AlertaConfig { umbralPct?: number; segundos?: number; canal: string; destinatarios: string[]; escalarA: string[]; tras: number }
export interface Dispositivo { tipo: string; identificador: string }
export interface ReglasAprobacion { requiere: boolean; rolesAprobadores: string[]; minAprobadores: number }
export interface PantallaConfig {
  agruparProductos: boolean; advertenciaPct: number; criticoPct: number; colorNormal: string; colorAdvertencia: string; colorCritico: string
  sonidoActivo: boolean; frecuenciaHz: number; duracionMs: number; volumen: number; columnas: number
}
export interface Estacion {
  id: string; nombre: string; descripcion: string; idSucursal: string; orden: number; responsable: string | null; personalAutorizado: string[]
  horarios: Horario[]; capacidadMaxima: number; categorias: string[]; productos: string[]; alcanceItems: 'asignado' | 'pedidoCompleto'
  estadosPermitidos: string[]; tiempoMaximoSeg: number; dependencias: Dependencia[]; ejecucion: 'secuencial' | 'paralela'; transicion: 'automatica' | 'manual'
  reglasAprobacion: ReglasAprobacion; motivosRechazo: string[]; alertas: AlertaConfig[]; requiereFoto: boolean; dispositivos: Dispositivo[]
  camaras: string[]; reglas?: string[]; obligatoria: boolean; esDespacho: boolean; pantalla: PantallaConfig; estado: boolean
}
export interface Pedido { id: string; numero: string; idSucursal: string; prioridad: number; dividido: boolean; estado: boolean; horaEntregaComprometida?: string }

export interface EstadoOrden { id: string; clave: string; etiqueta: string; color: string; esInicial: boolean; esFinal: boolean; esRechazo: boolean; bloqueaDespacho: boolean }
export interface ItemOrden { idProducto: string | null; nombre: string; cantidad: number; adicionales?: { idInsumo: string; nombre: string; cantidad: number }[]; modificaciones: string; observaciones: string; restriccionesAlimentarias: string[] }
export interface OrdenKds {
  id: string; idPedido: string; idEstacion: string; numeroPedido: string; items: ItemOrden[]; prioridad: number
  horaEntregaComprometida: string | null; estadoActual: string; estado: EstadoOrden | null; responsable: string | null
  creadoEn: string | null; iniciadoEn: string | null; completadoEn: string | null; version: number; seq: number; evidencias: string[]; aprobaciones: number
}
/** Cola completa de una estación: toda su configuración llega desde el backend. */
export interface ColaPaquete { estacion: Estacion; estados: EstadoFlujo[]; transiciones: TransicionFlujo[]; ordenes: OrdenKds[]; seq: number; serverNow: string }
export type TipoEventoKds = 'orden:nueva' | 'orden:actualizada' | 'orden:reasignada' | 'alerta:tiempo' | 'alerta:escalada'
export interface EventoKds {
  tipo: TipoEventoKds; seq: number; idEstacion: string; emitidoEn: string; serverNow?: string
  orden?: OrdenKds; version?: number; idOrden?: string; numeroPedido?: string; canal?: string; nivel?: number; destinatarios?: string[]
}
export interface EstacionVisible { id: string; nombre: string; idSucursal: string }
export interface ResultadoMutacion { orden: OrdenKds; pendienteAprobacion: boolean; seq: number; duplicado: boolean }
export interface ResumenPlantilla { estados: number; transiciones: number; estaciones: number }

/* ---------- Recuperación sin pérdida ni duplicados ---------- */
export interface EstadoCola { lastSeq: number; ordenes: Record<string, OrdenKds> }
export type ResultadoAplicar = { tipo: 'aplicado'; estado: EstadoCola } | { tipo: 'duplicado' } | { tipo: 'hueco' }
/**
 * Aplica un evento solo si es el siguiente seq exacto. Ignora los ya vistos (seq <= lastSeq) y avisa si hay hueco.
 * Además deduplica por id + versión: una orden nunca retrocede a una versión anterior.
 */
export function aplicarEvento(estado: EstadoCola, evento: EventoKds): ResultadoAplicar {
  if (evento.seq <= estado.lastSeq) return { tipo: 'duplicado' }
  if (evento.seq !== estado.lastSeq + 1) return { tipo: 'hueco' }
  const ordenes = { ...estado.ordenes }
  const orden = evento.orden
  if (orden && (ordenes[orden.id]?.version ?? 0) < orden.version) {
    if (orden.estado?.esFinal) delete ordenes[orden.id]
    else ordenes[orden.id] = orden
  }
  return { tipo: 'aplicado', estado: { lastSeq: evento.seq, ordenes } }
}
export const estadoDesdePaquete = (paquete: ColaPaquete): EstadoCola =>
  ({ lastSeq: paquete.seq, ordenes: Object.fromEntries(paquete.ordenes.map(orden => [orden.id, orden])) })

/* ---------- Presentación ---------- */
export type NivelTiempo = 'normal' | 'advertencia' | 'critico'
/** Nivel según el tiempo máximo de la estación y los umbrales configurados en su pantalla. */
export function nivelTiempo(transcurridoSeg: number, estacion: Pick<Estacion, 'tiempoMaximoSeg' | 'pantalla'>): NivelTiempo {
  if (!estacion.tiempoMaximoSeg) return 'normal'
  const pct = (transcurridoSeg / estacion.tiempoMaximoSeg) * 100
  return pct >= estacion.pantalla.criticoPct ? 'critico' : pct >= estacion.pantalla.advertenciaPct ? 'advertencia' : 'normal'
}
export const colorNivel = (nivel: NivelTiempo, pantalla: PantallaConfig) =>
  nivel === 'critico' ? pantalla.colorCritico : nivel === 'advertencia' ? pantalla.colorAdvertencia : pantalla.colorNormal
export function formatoDuracion(segundos: number): string {
  const total = Math.abs(Math.round(segundos))
  const texto = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  return segundos < 0 ? `-${texto}` : texto
}
/** Segundos desde `desde` con la hora del servidor: `offsetMs` = hora del servidor - hora local al recibirla. */
export const segundosDesde = (desde: string | null, ahoraMs: number, offsetMs: number) => (desde ? Math.max(0, (ahoraMs + offsetMs - Date.parse(desde)) / 1000) : 0)

export interface ProductoAgrupado { clave: string; nombre: string; cantidad: number; tickets: number }
/** Suma los productos iguales de todos los tickets visibles (misma referencia o, si no la hay, mismo nombre). */
export function agruparProductos(ordenes: OrdenKds[]): ProductoAgrupado[] {
  const grupos = new Map<string, ProductoAgrupado>()
  for (const orden of ordenes) {
    for (const item of orden.items) {
      const clave = item.idProducto ?? item.nombre
      const actual = grupos.get(clave) ?? { clave, nombre: item.nombre, cantidad: 0, tickets: 0 }
      grupos.set(clave, { ...actual, cantidad: actual.cantidad + item.cantidad, tickets: actual.tickets + 1 })
    }
  }
  return [...grupos.values()].sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre))
}
/** Transiciones que la persona puede ejecutar desde el estado actual de la orden (las automáticas las hace el sistema). */
export function transicionesDisponibles(orden: OrdenKds, paquete: Pick<ColaPaquete, 'estacion' | 'estados' | 'transiciones'>): { transicion: TransicionFlujo | null; destino: EstadoFlujo }[] {
  const { estacion, estados, transiciones } = paquete
  const definidas = transiciones.filter(row => row.desde === orden.estadoActual)
  const origenes = definidas.length > 0 ? definidas.map(row => ({ transicion: row, destino: estados.find(estado => estado.id === row.hasta) }))
    : estados.filter(estado => estado.id !== orden.estadoActual).map(destino => ({ transicion: null, destino }))
  return origenes.filter((item): item is { transicion: TransicionFlujo | null; destino: EstadoFlujo } => Boolean(item.destino))
    .filter(item => (item.transicion?.modo ?? estacion.transicion) !== 'automatica')
}
/** Ordena la cola: mayor prioridad primero y, a igual prioridad, la entrega comprometida más próxima. */
export const ordenarCola = (ordenes: OrdenKds[]) => [...ordenes].sort((a, b) => b.prioridad - a.prioridad
  || (Date.parse(a.horaEntregaComprometida ?? '') || Infinity) - (Date.parse(b.horaEntregaComprometida ?? '') || Infinity)
  || Date.parse(a.creadoEn ?? '') - Date.parse(b.creadoEn ?? ''))
export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
