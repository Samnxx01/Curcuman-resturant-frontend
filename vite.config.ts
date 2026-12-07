import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { createLogger, defineConfig, loadEnv } from 'vite'
import type { ProxyOptions } from 'vite'

/**
 * El navegador habla solo con el frontend (mismo origen): la dirección del backend nunca llega al cliente.
 * - Se quita `Origin` al reenviar, para que el puerto automático de Vite no tenga que estar en CORS_ORIGINS.
 * - Se quitan cabeceras que delatan al servidor de atrás.
 * - Si el backend no responde, el navegador recibe un 502 genérico, sin direcciones ni detalles internos.
 */
const proxy = (target: string, ws = false): ProxyOptions => ({
  target, changeOrigin: true, ws,
  configure: server => {
    server.on('proxyReq', request => request.removeHeader('origin'))
    server.on('proxyReqWs', request => request.removeHeader('origin'))
    server.on('proxyRes', response => { delete response.headers['x-powered-by']; delete response.headers.server })
    server.on('error', (_error, _request, response) => {
      if (response && 'writeHead' in response) {
        if (!response.headersSent) response.writeHead(502, { 'Content-Type': 'application/json' })
        response.end(JSON.stringify({ message: 'Servicio no disponible. Intenta de nuevo en un momento.' }))
      } else response?.destroy()
    })
  },
})

/** Reemplaza el volcado de errores del proxy por una sola línea, como máximo cada 30 s. */
function quietProxyLogger(target: string) {
  const logger = createLogger()
  const original = logger.error.bind(logger)
  let last = 0
  logger.error = (message, options) => {
    if (!message.includes('http proxy error')) { original(message, options); return }
    if (Date.now() - last < 30_000) return
    last = Date.now()
    logger.warn(`El backend (${target}) no responde. Inícialo con "npm run dev" en la carpeta backend.`, { timestamp: true })
  }
  return logger
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.BACKEND_URL
  if (!target || !/^https?:\/\//.test(target)) throw new Error('Configura BACKEND_URL en el .env del frontend')
  const routes = { '/api': proxy(target), '/socket.io': proxy(target, true) }
  return {
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    customLogger: quietProxyLogger(target),
    // Sin puerto fijo: si 5173 está ocupado, Vite usa el siguiente libre.
    server: { proxy: routes },
    // La versión compilada (`vite preview`) también pasa por el proxy.
    preview: { proxy: routes },
  }
})
