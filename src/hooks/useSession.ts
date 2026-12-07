import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { isUnauthorized } from '../domain/errors'
import type { Session } from '../domain/models'

const MAX_ESPERA_MS = 2_000_000_000

/** Estado de sesión: persistencia, revalidación con el servidor y cierre al vencer el token. */
export function useSession() {
  const { auth, sessionStore } = useServices()
  const [session, setSession] = useState<Session | null>(sessionStore.read)
  const replace = (next: Session | null) => { sessionStore.write(next); setSession(next) }
  const token = session?.accessToken
  // Una sesión que solo vive en memoria (p. ej. iniciada antes de compartirla) se publica para que otras pestañas la hereden.
  useEffect(() => { if (session && !sessionStore.read()) sessionStore.write(session) }, [session, sessionStore])
  // Iniciar o cerrar sesión en otra pestaña se refleja aquí.
  useEffect(() => sessionStore.watch(() => setSession(sessionStore.read())), [sessionStore])
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    auth.me(token, controller.signal).catch(cause => { if (isUnauthorized(cause)) { sessionStore.write(null); setSession(null) } })
    return () => controller.abort()
  }, [token, auth, sessionStore])
  const expiresAt = session?.expiresAt
  useEffect(() => {
    if (!expiresAt) return
    // setTimeout no admite esperas de más de ~24,8 días (se dispararía al instante): se espera por tramos hasta el vencimiento real.
    let timer = 0
    const esperar = () => {
      const falta = expiresAt - Date.now()
      if (falta <= 0) { sessionStore.write(null); setSession(null); return }
      timer = window.setTimeout(esperar, Math.min(falta, MAX_ESPERA_MS))
    }
    esperar()
    return () => window.clearTimeout(timer)
  }, [expiresAt, sessionStore])
  return { session, signIn: replace, signOut: () => replace(null) }
}
