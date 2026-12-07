import type { Rol, User } from './models'

export function filtrarUsuarios(users: User[], query: string): User[] {
  const text = query.trim().toLowerCase()
  return text ? users.filter(user => user.name.toLowerCase().includes(text) || user.email.toLowerCase().includes(text)) : users
}
export const nombresDeRoles = (user: User, roles: Rol[]) =>
  user.roleIds.map(id => roles.find(rol => rol.id === id)?.nombre).filter((nombre): nombre is string => Boolean(nombre))
export const alternarRol = (ids: string[], id: string) => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
export const mismosRoles = (a: string[], b: string[]) => a.length === b.length && a.every(id => b.includes(id))
