export type ScreenId = 'VitrinaPage' | 'LoginPage' | 'RegisterPage' | 'GestionPage' | 'RutasPage' | 'RolesPage' | 'EstacionesPage' | 'InventarioPanel' | 'KdsPage'
export type Access = 'public' | 'guest' | 'private'
export type TipoAccesoCodigo = 'publica' | 'hibrida' | 'privada'
interface ScreenDef { path: string; title: string; access: Access }

/** Pantallas disponibles, su ruta y su acceso por defecto (guest=pública, public=híbrida, private=privada). */
export const screenDefs: Record<ScreenId, ScreenDef> = {
  VitrinaPage: { path: '/carta', title: 'Carta', access: 'public' },
  LoginPage: { path: '/login', title: 'Iniciar sesión', access: 'guest' },
  RegisterPage: { path: '/registro', title: 'Crear cuenta', access: 'guest' },
  GestionPage: { path: '/gestion', title: 'Gestión', access: 'private' },
  RutasPage: { path: '/rutas', title: 'Rutas', access: 'private' },
  RolesPage: { path: '/roles', title: 'Roles', access: 'private' },
  EstacionesPage: { path: '/estaciones', title: 'Estaciones', access: 'private' },
  InventarioPanel: { path: '/inventario', title: 'Inventario', access: 'private' },
  KdsPage: { path: '/kds', title: 'KDS', access: 'private' },
}
/** Pantallas cuya ruta admite un segmento extra (p. ej. /kds/<idEstacion>). */
const conSegmento: ReadonlySet<string> = new Set(['KdsPage'])
export const screenIds = Object.keys(screenDefs) as ScreenId[]
export const isScreenId = (value: string): value is ScreenId => Object.hasOwn(screenDefs, value)
export const isValidPath = (path: string) => path.length <= 250 && /^\/(?!\/)[^\s?#]*$/.test(path)

/** Ruta parametrizada en el backend (catálogo). */
export interface DynamicRoute { componente: string; path: string; titulo: string; tiposAcceso: TipoAccesoCodigo[]; mostrarEnMenu?: boolean }
/** `screen` es el nombre del componente; si no existe en el frontend se muestra una pantalla de componente pendiente. */
export interface RouteEntry { path: string; screen: string; title: string; access: Access; menu: boolean }

/**
 * Una ruta puede tener varios tipos de acceso; se combinan así:
 * híbrida (o pública + privada) -> todos, con o sin sesión; solo pública -> visitantes sin sesión; solo privada -> exige sesión.
 * Login y registro nunca pueden ser privados: nadie podría llegar a iniciar sesión.
 */
export function accessOf(tipos: TipoAccesoCodigo[]): Access {
  const todos = tipos.includes('hibrida') || (tipos.includes('publica') && tipos.includes('privada'))
  return todos ? 'public' : tipos.includes('publica') ? 'guest' : 'private'
}
export interface AlcanceMenu { etiqueta: string; clase: 'todos' | 'visitantes' | 'sesion' | 'oculta' }
/** Para quién aparece la ruta en el navbar, según sus tipos de acceso y si se lista en el menú. */
export function alcanceMenu(tipos: TipoAccesoCodigo[], mostrarEnMenu: boolean): AlcanceMenu {
  if (!mostrarEnMenu) return { etiqueta: 'No aparece en el navbar', clase: 'oculta' }
  const access = accessOf(tipos)
  return access === 'public' ? { etiqueta: 'Navbar: todos', clase: 'todos' }
    : access === 'guest' ? { etiqueta: 'Navbar: solo visitantes', clase: 'visitantes' } : { etiqueta: 'Navbar: solo con sesión', clase: 'sesion' }
}
function accessFor(screen: string, tipos: TipoAccesoCodigo[]): Access {
  const access = accessOf(tipos)
  return access === 'private' && (screen === 'LoginPage' || screen === 'RegisterPage') ? 'guest' : access
}
/** Tabla efectiva: las rutas del catálogo reemplazan a las de su pantalla; las demás conservan su ruta por defecto. */
export function buildRoutes(dynamic: DynamicRoute[]): RouteEntry[] {
  const fromCatalog = dynamic.filter(route => isValidPath(route.path)).map((route): RouteEntry =>
    ({ path: route.path, screen: route.componente, title: route.titulo, access: accessFor(route.componente, route.tiposAcceso ?? []), menu: route.mostrarEnMenu !== false }))
  const covered = new Set(fromCatalog.map(entry => entry.screen))
  const defaults = screenIds.filter(id => !covered.has(id)).map((screen): RouteEntry => ({ path: screenDefs[screen].path, screen, title: screenDefs[screen].title, access: screenDefs[screen].access, menu: true }))
  const seen = new Set<string>()
  return [...fromCatalog, ...defaults].filter(entry => !seen.has(entry.path) && Boolean(seen.add(entry.path)))
}
export const pathOf = (table: RouteEntry[], screen: ScreenId) => table.find(entry => entry.screen === screen)?.path ?? screenDefs[screen].path

/** Vista previa: permite ver una pantalla solo-visitante (login, registro) aun con sesión iniciada. El parámetro es un token opaco, no una palabra legible. */
export const PREVIEW_PARAM = 'v'
export const previewTokenOf = (search: string) => new URLSearchParams(search).get(PREVIEW_PARAM)
export const withPreview = (path: string, token: string) => `${path}?${PREVIEW_PARAM}=${token}`

export interface Resolved { path: string; title: string; screen: string | null; known: boolean }
/** Decide qué pantalla corresponde a una URL según haya sesión o no. */
export function resolveRoute(url: string, authenticated: boolean, table: RouteEntry[], preview = false): Resolved {
  const find = (path: string) => table.find(entry => entry.path === path)
  const base = table.find(entry => conSegmento.has(entry.screen) && url.startsWith(`${entry.path}/`) && url.length > entry.path.length + 1)
  const wanted = find(url === '/' ? pathOf(table, 'VitrinaPage') : url) ?? (base && { ...base, path: url })
  if (!wanted && !authenticated && !preview) {
    // Una ruta privada parametrizada no figura en el catálogo de visitantes: se pide iniciar sesión en lugar de decir que no existe.
    const login = find(pathOf(table, 'LoginPage'))
    if (login) return { path: login.path, title: login.title, screen: login.screen, known: true }
  }
  if (!wanted) return { path: url, title: 'No encontrada', screen: null, known: false }
  const target = wanted.access === 'private' && !authenticated ? find(pathOf(table, 'LoginPage'))
    : wanted.access === 'guest' && authenticated && !preview ? find(pathOf(table, 'GestionPage')) : wanted
  const final = target ?? wanted
  return { path: final.path, title: final.title, screen: final.screen, known: true }
}
/** Enlaces del menú: lo que la persona puede visitar ahora (sin la pantalla de registro). */
export const navLinks = (table: RouteEntry[], authenticated: boolean) => table.filter(entry =>
  entry.menu && entry.screen !== 'RegisterPage' && (entry.access === 'public' || (entry.access === 'private' && authenticated) || (entry.access === 'guest' && !authenticated)))
