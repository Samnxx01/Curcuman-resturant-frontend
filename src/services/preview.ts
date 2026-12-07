import type { PreviewStore } from '../domain/ports'

const key = 'curcuma.vista'
const random = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
let memory = ''
export const previewStore: PreviewStore = {
  token() {
    try {
      const stored = sessionStorage.getItem(key)
      if (stored) return stored
      const created = random()
      sessionStorage.setItem(key, created)
      return created
    } catch { return memory || (memory = random()) }
  },
  isValid(candidate) {
    if (!candidate) return false
    try { return candidate === sessionStorage.getItem(key) } catch { return candidate === memory }
  },
}
