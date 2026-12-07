import type { Rol, Session } from './models'
import type { RouteEntry } from './routes'

/** Destinos tras iniciar / cerrar sesión; '' significa el comportamiento por defecto. */
export interface Destinos { login: string; logout: string }
export const sinDestinos = (): Destinos => ({ login: '', logout: '' })

export interface DestinoOpcion { path: string; title: string }
/** Rutas a las que se puede enviar a alguien: las que existen en la tabla (sin registro, que es solo de visitantes). */
export const opcionesDestino = (table: RouteEntry[]): DestinoOpcion[] =>
  table.filter(entry => entry.screen !== 'RegisterPage').map(entry => ({ path: entry.path, title: entry.title }))

/** Usa el destino configurado solo si existe en la tabla de rutas; si no, el de respaldo. */
export const destinoValido = (table: RouteEntry[], configurado: string | undefined, respaldo: string) =>
  configurado && table.some(entry => entry.path === configurado) ? configurado : respaldo
export const destinosDe = (session: Session | null): Destinos => session?.redirects ?? sinDestinos()

/** Borrador por rol: lo que está seleccionado en el modal de redirecciones. */
export type BorradorDestinos = Record<string, Destinos>
export const destinosDeRol = (rol: Rol): Destinos => ({ login: rol.redirectLogin ?? '', logout: rol.redirectLogout ?? '' })
export const cambiaron = (rol: Rol, actual: Destinos) => {
  const base = destinosDeRol(rol)
  return base.login !== actual.login || base.logout !== actual.logout
}
export const destinosPayload = (d: Destinos) => ({ redirectLogin: d.login, redirectLogout: d.logout })
