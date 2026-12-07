import { http } from './http'
import type { UsersApi } from '../domain/ports'
import type { User } from '../domain/models'

export const usersApi: UsersApi = {
  async list(token, signal) { return (await http<{ data: User[] }>('/security/users?limit=100', { component: 'RolesPage', token, signal })).data },
  async create(token, body) { return (await http<{ user: User }>('/security/users', { component: 'RolesPage', token, method: 'POST', body })).user },
  async assignRoles(token, id, roleIds) {
    return (await http<{ user: User }>(`/security/users/${id}/roles`, { component: 'RolesPage', token, method: 'PUT', body: { roleIds } })).user
  },
}
