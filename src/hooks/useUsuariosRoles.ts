import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import type { User } from '../domain/models'
import { alternarRol, filtrarUsuarios, mismosRoles, nombresDeRoles } from '../domain/usuarios'
import { useCrud } from './useCrud'
import { useNotifier } from './useToasts'
import { usePaginacion } from './usePaginacion'

/** Lista usuarios y permite relacionarlos con roles. */
export function useUsuariosRoles(token: string) {
  const { users: api, realtime } = useServices()
  const notifier = useNotifier()
  const roles = useCrud('roles', token)
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [revision, setRevision] = useState(0)
  // Si otra sesión cambia usuarios o sus roles, la lista se actualiza sola.
  useEffect(() => realtime.onDataChanged(token, event => { if (!event || event.entity === 'users') setRevision(value => value + 1) }), [realtime, token])
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const data = await api.list(token, controller.signal)
        if (!controller.signal.aborted) { setUsers(data); setError('') }
      } catch (cause) { if (!controller.signal.aborted) setError(errorMessage(cause)) }
    }
    void load()
    return () => controller.abort()
  }, [api, token, revision])
  const filtrados = filtrarUsuarios(users, query)
  const paginacion = usePaginacion(filtrados, 8)
  const selected = users.find(user => user.id === selectedId) ?? null
  async function save() {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await api.assignRoles(token, selected.id, draft)
      setUsers(current => current.map(user => user.id === updated.id ? updated : user))
      setDraft(updated.roleIds); setError('')
      notifier.show('ok', `Roles de ${updated.name} actualizados`)
    } catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message) } finally { setSaving(false) }
  }
  return {
    users: paginacion.items, paginacion, total: filtrados.length, roles: roles.rows.filter(rol => rol.estado), selected, draft, query, saving,
    setQuery: (value: string) => { setQuery(value); paginacion.ir(1) },
    error: error || roles.error,
    dirty: Boolean(selected) && !mismosRoles(draft, selected?.roleIds ?? []),
    rolesDe: (user: User) => nombresDeRoles(user, roles.rows),
    select: (user: User) => { setSelectedId(user.id); setDraft(user.roleIds) },
    toggle: (id: string) => setDraft(current => alternarRol(current, id)),
    save,
  }
}
