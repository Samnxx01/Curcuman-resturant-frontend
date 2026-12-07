import { inventarioApi } from './inventario.service'
import { authApi, rememberedEmailStore, sessionStore } from './auth'
import { usersApi } from './users'
import { routesApi } from './routes'
import { realtimeApi } from './realtime'
import { notifier } from './toasts'
import { previewStore } from './preview'
import { gestionApi, vitrinaApi } from './carta'
import { estacionesApi } from './estaciones.service'
import { kdsApi } from './kds.socket'
import type { Services } from '../domain/ports'

/** Implementaciones reales; se sustituyen mediante ServicesContext (p. ej. en pruebas). */
export const services: Services = { toasts: notifier, rememberedEmail: rememberedEmailStore, preview: previewStore, users: usersApi, routes: routesApi, realtime: realtimeApi, auth: authApi, sessionStore, vitrina: vitrinaApi, gestion: gestionApi, estaciones: estacionesApi, inventario: inventarioApi, kds: kdsApi }
