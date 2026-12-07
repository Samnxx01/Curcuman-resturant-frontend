import type { Corporativo } from './corporativo'
import type { DynamicRoute } from './routes'
import type { Toast, ToastKind } from './toasts'
import type { ColaPaquete, EntidadEstacion, EstacionVisible, OrdenKds, ResumenPlantilla } from './estaciones'
import type { CuerpoMovimiento, CuerpoPreparacion, EntidadInventario } from './inventario'
import type { CartaEvent, Entidad, EntidadTipos, CategoriaCarta, MenuDia, Modalidad, Session, User } from './models'

/** Contratos que la lógica de la app necesita; las implementaciones viven en services/. */
export interface AuthApi {
  login(email: string, password: string): Promise<Session>
  register(name: string, email: string, password: string): Promise<unknown>
  me(token: string, signal?: AbortSignal): Promise<{ user: User }>
}
export interface SessionStore { read(): Session | null; write(session: Session | null): void; watch(onChange: () => void): () => void }
/** Correo recordado en este navegador (nunca la contraseña). */
export interface RememberedEmailStore { read(): string; write(email: string | null): void }
/** Token opaco de vista previa: vive solo en la sesión del navegador y la nueva pestaña lo hereda. */
export interface PreviewStore { token(): string; isValid(candidate: string | null): boolean }
export interface VitrinaApi {
  carta(signal?: AbortSignal): Promise<CategoriaCarta[]>
  menuDelDia(signal?: AbortSignal): Promise<MenuDia | null>
  modalidades(signal?: AbortSignal): Promise<Modalidad[]>
  corporativo(signal?: AbortSignal): Promise<Corporativo | null>
}
export interface GestionApi {
  list<E extends Entidad>(entity: E, token: string, signal?: AbortSignal): Promise<EntidadTipos[E][]>
  save(entity: Entidad, token: string, id: string | null, body: unknown): Promise<unknown>
  remove(entity: Entidad, token: string, id: string): Promise<void>
}
/** `null` indica resincronización completa (p. ej. tras reconectar). Devuelve la función para cancelar. */
export type CartaListener = (event: CartaEvent | null) => void
export interface DataEvent { entity: string; operation: string; id: string }
export type DataListener = (event: DataEvent | null) => void
export interface RealtimeApi {
  onCartaChanged(listener: CartaListener): () => void
  /** Cambios de datos de gestión (seguridad, usuarios, estaciones) para sesiones autenticadas; `null` = reconexión, recargar todo. */
  onDataChanged(token: string, listener: DataListener): () => void
  /** Vista previa en vivo: lo que alguien ajusta se ve en todas las pantallas sin guardar. `origen` identifica a quien lo emite. */
  onVistaPrevia(listener: (config: unknown, origen: string) => void): () => void
  emitirVistaPrevia(token: string, config: unknown): void
  readonly clienteId: string
}
export interface UsersApi {
  list(token: string, signal?: AbortSignal): Promise<User[]>
  assignRoles(token: string, id: string, roleIds: string[]): Promise<User>
  create(token: string, body: { name: string; email: string; password: string; roleIds: string[] }): Promise<User>
}
export interface RoutesApi { catalog(token?: string, signal?: AbortSignal): Promise<DynamicRoute[]> }
/** Avisos (toasts) visibles para la persona; la UI se suscribe con `subscribe`/`snapshot`. */
export interface Notifier {
  show(kind: ToastKind, message: string): void
  dismiss(id: number): void
  subscribe(listener: () => void): () => void
  snapshot(): Toast[]
}
/** CRUD del motor de estaciones y lecturas del KDS por HTTP. */
export interface EstacionesApi {
  /** `maxPaginas` limita cuántas páginas de 100 se traen (útil para historiales largos). */
  list<T>(entity: EntidadEstacion, token: string, signal?: AbortSignal, maxPaginas?: number): Promise<T[]>
  save(entity: EntidadEstacion, token: string, id: string | null, body: unknown): Promise<unknown>
  remove(entity: EntidadEstacion, token: string, id: string): Promise<void>
  cola(token: string, idEstacion: string, signal?: AbortSignal): Promise<ColaPaquete>
  visibles(token: string, signal?: AbortSignal): Promise<EstacionVisible[]>
  sembrarPlantilla(token: string, idSucursal: string): Promise<ResumenPlantilla>
}
/** Inventario de insumos: CRUD de unidades, insumos y recetas, lectura de existencias y kárdex, y registro de movimientos. */
export interface InventarioApi {
  list<T>(entity: EntidadInventario, token: string, signal?: AbortSignal, maxPaginas?: number): Promise<T[]>
  save(entity: EntidadInventario, token: string, id: string | null, body: unknown): Promise<unknown>
  remove(entity: EntidadInventario, token: string, id: string): Promise<void>
  registrarMovimiento(token: string, body: CuerpoMovimiento): Promise<void>
  preparar(token: string, body: CuerpoPreparacion): Promise<void>
}
export type EstadoConexionKds = 'conectando' | 'conectado' | 'sincronizando' | 'desconectado' | 'error'
/** Estado observable de una pantalla KDS; `offsetMs` corrige el reloj local con el del servidor. */
export interface KdsVista {
  estado: EstadoConexionKds; paquete: ColaPaquete | null; ordenes: OrdenKds[]; lastSeq: number; offsetMs: number
  pendientes: number; error: string; alertas: number; nuevas: number
}
export interface KdsStore {
  subscribe(listener: () => void): () => void
  snapshot(): KdsVista
  transicionar(orden: OrdenKds, aEstado: string, extra?: { motivo?: string; evidenciaUrl?: string }): void
  reasignar(orden: OrdenKds, idUsuario: string): void
  reconocerAvisos(): void
}
export interface KdsApi { abrir(token: string, idEstacion: string): KdsStore }
export interface Services { toasts: Notifier; rememberedEmail: RememberedEmailStore; preview: PreviewStore; users: UsersApi; routes: RoutesApi; realtime: RealtimeApi; auth: AuthApi; sessionStore: SessionStore; vitrina: VitrinaApi; gestion: GestionApi; estaciones: EstacionesApi; inventario: InventarioApi; kds: KdsApi }
