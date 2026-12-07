import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import type { CartaListener, DataListener, RealtimeApi } from '../domain/ports'

// Una sola conexión compartida mientras haya al menos un suscriptor.
const origin = (import.meta.env.VITE_SOCKET_URL ?? '').replace(/\/$/, '')
const listeners = new Set<CartaListener>()
const previewListeners = new Set<(config: unknown, origen: string) => void>()
const clienteId = Math.random().toString(36).slice(2) + Date.now().toString(36)
let socket: Socket | null = null

function connect() {
  socket = io(`${origin}/carta`, { reconnectionDelayMax: 10000 })
  socket.on('carta:changed', event => listeners.forEach(listener => listener(event)))
  // Tras una reconexión pudieron perderse avisos: se pide recargar todo.
  socket.on('corporativo:preview', (mensaje: { origen: string; data: unknown }) => previewListeners.forEach(listener => listener(mensaje.data, mensaje.origen)))
  socket.io.on('reconnect', () => listeners.forEach(listener => listener(null)))
}
// Canal autenticado: avisa a toda sesión abierta que algo cambió, para que modales y vistas se refresquen solos.
const dataListeners = new Set<DataListener>()
let dataSocket: Socket | null = null
let dataToken = ''
function connectData(token: string) {
  dataToken = token
  dataSocket = io(origin || undefined, { auth: { token }, reconnectionDelayMax: 10000 })
  dataSocket.on('data:changed', event => dataListeners.forEach(listener => listener(event)))
  dataSocket.io.on('reconnect', () => dataListeners.forEach(listener => listener(null)))
}
export const realtimeApi: RealtimeApi = {
  clienteId,
  onVistaPrevia(listener) {
    previewListeners.add(listener)
    if (!socket) connect()
    return () => {
      previewListeners.delete(listener)
      if (listeners.size === 0 && previewListeners.size === 0) { socket?.disconnect(); socket = null }
    }
  },
  emitirVistaPrevia(token, config) {
    if (!dataSocket) connectData(token)
    dataSocket?.emit('corporativo:preview', config, clienteId)
  },
  onDataChanged(token, listener) {
    dataListeners.add(listener)
    if (dataSocket && dataToken !== token) { dataSocket.disconnect(); dataSocket = null }
    if (!dataSocket) connectData(token)
    return () => {
      dataListeners.delete(listener)
      if (dataListeners.size === 0) { dataSocket?.disconnect(); dataSocket = null }
    }
  },
  onCartaChanged(listener) {
    listeners.add(listener)
    if (!socket) connect()
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0 && previewListeners.size === 0) { socket?.disconnect(); socket = null }
    }
  },
}
