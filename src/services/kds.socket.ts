import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import { aplicarEvento, estadoDesdePaquete } from '../domain/estaciones'
import type { ColaPaquete, EstadoCola, EventoKds, OrdenKds, ResultadoMutacion } from '../domain/estaciones'
import type { EstadoConexionKds, KdsApi, KdsStore, KdsVista } from '../domain/ports'

const origin = (import.meta.env.VITE_SOCKET_URL ?? '').replace(/\/$/, '')
const TIPOS: EventoKds['tipo'][] = ['orden:nueva', 'orden:actualizada', 'orden:reasignada', 'alerta:tiempo', 'alerta:escalada']
const ACK_MS = 8000
interface Accion { clientEventId: string; evento: 'orden:transicion' | 'orden:reasignar'; datos: Record<string, unknown> }
interface Ack<T> { ok: boolean; data?: T; status?: number; message?: string }
type RespuestaSync = { modo: 'delta'; eventos: EventoKds[]; seq: number; serverNow: string } | ({ modo: 'snapshot' } & ColaPaquete)

const nuevoId = () => `kds-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
function leerCola(clave: string): Accion[] {
  try { const valor = JSON.parse(sessionStorage.getItem(clave) ?? '[]') as unknown; return Array.isArray(valor) ? valor as Accion[] : [] } catch { return [] }
}

/**
 * Conexión de una pantalla KDS al namespace /kds. Guarda `lastSeq`, descarta eventos repetidos (seq/versión),
 * detecta huecos y pide `cola:sync`; las acciones hechas sin conexión se encolan y se reintentan con el mismo clientEventId.
 */
function crearStore(token: string, idEstacion: string): KdsStore {
  const claveCola = `kds:acciones:${idEstacion}`
  const listeners = new Set<() => void>()
  let socket: Socket | null = null
  let cola: EstadoCola = { lastSeq: 0, ordenes: {} }
  let paquete: ColaPaquete | null = null
  let estado: EstadoConexionKds = 'desconectado'
  let offsetMs = 0
  let error = ''
  let sincronizando = false
  let alertas = 0
  let nuevas = 0
  let pendientes = leerCola(claveCola)
  let vaciando = false
  let buffer: EventoKds[] = []
  let vista = construir()

  function construir(): KdsVista {
    return { estado, paquete, ordenes: Object.values(cola.ordenes), lastSeq: cola.lastSeq, offsetMs, pendientes: pendientes.length, error, alertas, nuevas }
  }
  function emitir() { vista = construir(); listeners.forEach(listener => listener()) }
  const guardarPendientes = () => { try { sessionStorage.setItem(claveCola, JSON.stringify(pendientes)) } catch { /* sin almacenamiento disponible */ } }
  const corregirReloj = (serverNow?: string) => { if (serverNow) offsetMs = Date.parse(serverNow) - Date.now() }

  function aplicar(evento: EventoKds) {
    corregirReloj(evento.serverNow)
    const resultado = aplicarEvento(cola, evento)
    if (resultado.tipo === 'aplicado') {
      cola = resultado.estado
      if (evento.tipo === 'orden:nueva') nuevas++
      if (evento.tipo === 'alerta:tiempo' || evento.tipo === 'alerta:escalada') alertas++
    } else if (resultado.tipo === 'hueco') { buffer.push(evento); void sincronizar() }
  }
  function drenarBuffer() {
    const guardados = buffer.sort((a, b) => a.seq - b.seq)
    buffer = []
    for (const evento of guardados) {
      const antes = cola.lastSeq
      aplicar(evento)
      if (cola.lastSeq === antes && evento.seq > cola.lastSeq + 1) break // el hueco persiste: otro sync lo resolverá
    }
  }
  async function sincronizar() {
    if (!socket?.connected || sincronizando) return
    sincronizando = true; estado = 'sincronizando'; emitir()
    try {
      const res = await socket.timeout(ACK_MS).emitWithAck('cola:sync', { idEstacion, lastSeq: cola.lastSeq }) as Ack<RespuestaSync>
      if (!res.ok || !res.data) throw new Error(res.message ?? 'No se pudo sincronizar la cola.')
      corregirReloj(res.data.serverNow)
      if (res.data.modo === 'snapshot') {
        if (res.data.seq >= cola.lastSeq) { paquete = res.data; cola = estadoDesdePaquete(res.data) }
      } else res.data.eventos.forEach(aplicar)
      drenarBuffer()
      estado = 'conectado'; error = ''
    } catch (cause) { error = cause instanceof Error ? cause.message : 'No se pudo sincronizar la cola.'; estado = 'error' }
    sincronizando = false
    emitir()
    // Si quedó un hueco sin resolver, se pide otra sincronización (salvo que haya fallado la conexión).
    if (buffer.length > 0 && estado !== 'error') void sincronizar()
    void vaciarPendientes()
  }
  /** Reintenta en orden las acciones guardadas; solo se descarta una cuando el servidor responde (ok o rechazo definitivo). */
  async function vaciarPendientes() {
    if (vaciando || !socket?.connected) return
    vaciando = true
    while (pendientes.length > 0 && socket?.connected) {
      const accion = pendientes[0]
      try {
        const res = await socket.timeout(ACK_MS).emitWithAck(accion.evento, accion.datos) as Ack<ResultadoMutacion>
        if (!res.ok) error = res.message ?? 'La acción fue rechazada.'
        else error = ''
        pendientes = pendientes.filter(item => item.clientEventId !== accion.clientEventId)
        guardarPendientes(); emitir()
      } catch { break } // sin respuesta: se conserva y se reintenta con el mismo id
    }
    vaciando = false
  }
  function conectar() {
    estado = 'conectando'
    socket = io(`${origin}/kds`, { auth: { token }, reconnectionDelayMax: 10000 })
    socket.on('connect', () => { void sincronizar() })
    socket.on('disconnect', () => { estado = 'desconectado'; emitir() })
    socket.on('connect_error', (cause: Error) => { estado = 'error'; error = cause.message; emitir() })
    for (const tipo of TIPOS) socket.on(tipo, (evento: EventoKds) => { if (sincronizando) buffer.push(evento); else aplicar(evento); emitir() })
    // Un snapshot espontáneo solo se acepta si no retrocede la cola.
    socket.on('cola:snapshot', (datos: ColaPaquete) => { if (datos.seq >= cola.lastSeq) { paquete = datos; cola = estadoDesdePaquete(datos); emitir() } })
    emitir()
  }
  function desconectar() { socket?.disconnect(); socket = null; estado = 'desconectado' }
  function encolar(evento: Accion['evento'], datos: Record<string, unknown>) {
    const clientEventId = nuevoId()
    const accion: Accion = { clientEventId, evento, datos: { ...datos, clientEventId } }
    pendientes = [...pendientes, accion]; guardarPendientes(); emitir()
    void vaciarPendientes()
  }
  return {
    subscribe(listener) {
      listeners.add(listener)
      if (!socket) conectar()
      return () => { listeners.delete(listener); if (listeners.size === 0) desconectar() }
    },
    snapshot: () => vista,
    transicionar: (orden: OrdenKds, aEstado: string, extra = {}) => encolar('orden:transicion', { idOrden: orden.id, aEstado, version: orden.version, ...extra }),
    reasignar: (orden: OrdenKds, idUsuario: string) => encolar('orden:reasignar', { idOrden: orden.id, idUsuario, version: orden.version }),
    reconocerAvisos: () => { alertas = 0; nuevas = 0; emitir() },
  }
}
export const kdsApi: KdsApi = { abrir: crearStore }
