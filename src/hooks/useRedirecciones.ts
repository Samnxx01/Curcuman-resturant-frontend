import { useState } from 'react'
import { cambiaron, destinosDeRol, destinosPayload } from '../domain/redirects'
import type { BorradorDestinos, Destinos } from '../domain/redirects'
import { useCrud } from './useCrud'

/** Edita, por rol, a dónde se redirige después de iniciar y de cerrar sesión. */
export function useRedirecciones(token: string) {
  const crud = useCrud('roles', token)
  const [cambios, setCambios] = useState<BorradorDestinos>({})
  const [guardando, setGuardando] = useState<string | null>(null)
  const actual = (id: string): Destinos => cambios[id] ?? destinosDeRol(crud.rows.find(rol => rol.id === id)!)
  const roles = crud.rows.filter(rol => rol.estado)
  async function guardar(id: string) {
    setGuardando(id)
    const ok = await crud.save(id, destinosPayload(actual(id)))
    if (ok) setCambios(current => Object.fromEntries(Object.entries(current).filter(([key]) => key !== id)))
    setGuardando(null)
  }
  return {
    roles, error: crud.error, guardando, valores: actual,
    modificado: (id: string) => { const rol = crud.rows.find(item => item.id === id); return Boolean(rol) && cambiaron(rol!, actual(id)) },
    cambiar: (id: string, parche: Partial<Destinos>) => setCambios(current => ({ ...current, [id]: { ...actual(id), ...parche } })),
    guardar,
  }
}
