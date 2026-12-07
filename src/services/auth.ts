import { http } from './http'
import type { AuthApi, RememberedEmailStore, SessionStore } from '../domain/ports'
import type { Session, User } from '../domain/models'

export const authApi: AuthApi = {
  async login(email, password) {
    const data = await http<{ accessToken: string; expiresIn: number; user: User; redirects?: { login: string; logout: string } }>('/auth/login', { component: 'LoginPage', body: { email, password } })
    return { accessToken: data.accessToken, expiresAt: Date.now() + data.expiresIn * 1000, user: data.user, redirects: data.redirects }
  },
  register: (name, email, password) => http<{ user: User }>('/auth/register', { component: 'RegisterPage', body: { name, email, password } }),
  me: (token, signal) => http<{ user: User }>('/auth/me', { component: 'AccountPage', token, signal }),
}
// Cookies compartidas entre pestañas (mismo origen). Límite del navegador: ~4 KB por cookie.
const LIMITE_COOKIE = 4000
function leerCookie(nombre: string): string | null {
  for (const parte of document.cookie.split('; ')) {
    const corte = parte.indexOf('=')
    if (corte > 0 && parte.slice(0, corte) === nombre) return decodeURIComponent(parte.slice(corte + 1))
  }
  return null
}
function escribirCookie(nombre: string, valor: string | null, venceEn: number) {
  const atributos = `; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
  if (valor === null) { document.cookie = `${nombre}=; expires=Thu, 01 Jan 1970 00:00:00 GMT${atributos}`; return }
  const codificado = encodeURIComponent(valor)
  if (codificado.length > LIMITE_COOKIE) throw new Error('Cookie demasiado grande')
  document.cookie = `${nombre}=${codificado}; expires=${new Date(venceEn).toUTCString()}${atributos}`
}

const storageKey = 'curcuma.session'
export const sessionStore: SessionStore = {
  read() {
    try {
      const stored: unknown = JSON.parse(leerCookie(storageKey) ?? 'null')
      if (!stored || typeof stored !== 'object') return null
      const value = stored as Session
      return typeof value.accessToken === 'string' && typeof value.expiresAt === 'number' && value.expiresAt > Date.now() && value.user ? value : null
    } catch { return null }
  },
  write(session) {
    try {
      if (!session) { escribirCookie(storageKey, null, 0); return }
      escribirCookie(storageKey, JSON.stringify(session), session.expiresAt)
      // El navegador ignora en silencio las cookies bloqueadas: se comprueba que quedó guardada.
      if (leerCookie(storageKey) === null) console.warn('El navegador no guardó la cookie de sesión; solo se mantiene en esta pestaña.')
    } catch (error) { console.warn('No se pudo guardar la sesión en cookie; solo se mantiene en esta pestaña.', error) }
  },
  /** Las cookies no emiten eventos: se revisa al volver a una pestaña (foco/visibilidad) para igualar el estado entre pestañas. */
  watch(onChange) {
    const revisar = () => { if (document.visibilityState === 'visible') onChange() }
    window.addEventListener('focus', revisar)
    document.addEventListener('visibilitychange', revisar)
    return () => { window.removeEventListener('focus', revisar); document.removeEventListener('visibilitychange', revisar) }
  },
}

const emailKey = 'curcuma.email'
const UN_ANIO = 365 * 24 * 3600 * 1000
export const rememberedEmailStore: RememberedEmailStore = {
  read() { try { return leerCookie(emailKey) ?? '' } catch { return '' } },
  write(email) {
    try { if (email) escribirCookie(emailKey, email, Date.now() + UN_ANIO); else escribirCookie(emailKey, null, 0) } catch { /* Sin cookies: simplemente no se recuerda. */ }
  },
}
