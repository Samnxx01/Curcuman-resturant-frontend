import type { Entidad } from './models'

export type TabId = Extract<Entidad, 'categorias' | 'productos' | 'menus' | 'modalidades'>
export const gestionTabs: readonly { id: TabId; label: string }[] = [
  { id: 'categorias', label: 'Categorías' }, { id: 'productos', label: 'Productos' }, { id: 'menus', label: 'Menú del día' }, { id: 'modalidades', label: 'Modalidades de compra' },
]
