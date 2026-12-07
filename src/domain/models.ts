import type { Corporativo } from './corporativo'
export interface User { id: string; name: string; email: string; estado: boolean; roleIds: string[] }
export interface Session { accessToken: string; expiresAt: number; user: User; redirects?: { login: string; logout: string } }
/** Opcional/adicional: en un producto viene de un insumo (`idInsumo`) y descuenta `cantidad` al pedirlo; en el menú del día es solo nombre y precio. Precios en centavos. */
export interface Variante { nombre: string; precioAdicional: number; idInsumo?: string; cantidad?: number; idUnidad?: string | null }
export interface Categoria { id: string; nombre: string; descripcion: string; orden: number; esEspecialidad: boolean; estado: boolean }
export interface Producto {
  stock?: number | null;
  id: string; nombre: string; descripcion: string; precio: number; nuevo: boolean; imagen: string
  orden: number; estado: boolean; idCategoria: string | null; idReceta?: string | null; variantes: Variante[]
}
export interface CategoriaCarta extends Categoria { productos: Producto[] }
export interface CambioAcompanamiento extends Variante { idInsumoOrigen: string; nombreOrigen: string }
export interface OpcionMenu { cambios?: CambioAcompanamiento[]; stock?: number | null; orden: number; imagen?: string; idProducto?: string | null; nombre: string; descripcion: string; acompanamientos: string; idsAcompanamiento?: string[]; precio: number; variantes: Variante[] }
/** Modalidad de compra que se ofrece al entrar a la carta; la parametriza la empresa en Gestión de la carta. */
export interface Modalidad { id: string; clave: string; titulo: string; detalle: string; orden: number; estado: boolean }
export interface MenuDia { id: string; fecha: string; nota: string; estado: boolean; opciones: OpcionMenu[] }
export interface TipoAcceso { id: string; nombre: string; codigo: 'publica' | 'hibrida' | 'privada'; estado: boolean; sistema: boolean }
export interface RutaSeguridad { id: string; componente: string; path: string; titulo: string; estado: boolean; mostrarEnMenu?: boolean; idTiposAcceso: string[] }
export interface Rol { id: string; nombre: string; descripcion: string; estado: boolean; sistema: boolean; esSuperUsuario?: boolean; idAcciones: string[]; redirectLogin?: string; redirectLogout?: string }
export interface Accion { id: string; nombre: string; codigo: string; estado: boolean; sistema: boolean; idRecurso: string | null; idOperacion: string | null }
export interface Operacion { id: string; nombre: string; codigo: string; estado: boolean; sistema: boolean }
export interface Recurso { id: string; nombre: string; codigo: string; estado: boolean; sistema: boolean }
export interface RolCorporativo { id: string; nombre: string; descripcion: string; estado: boolean; sistema: boolean; porDefecto: boolean }
/** Parámetros de seguridad (documento único): tope de acciones por rol; null = sin tope. */
export interface ParametrosSeguridad { id: string; maxAccionesPorRol: number | null; jwtTtlSegundos: number | null }
export type Entidad = 'corporativo' | 'parametrosseguridad' | 'rolescorporativos' | 'operaciones' | 'recursos' | 'categorias' | 'productos' | 'menus' | 'modalidades' | 'rutasseguridad' | 'tiposacceso' | 'roles' | 'acciones'
export interface EntidadTipos {
  corporativo: Corporativo; parametrosseguridad: ParametrosSeguridad; categorias: Categoria; productos: Producto; menus: MenuDia; modalidades: Modalidad; rutasseguridad: RutaSeguridad; tiposacceso: TipoAcceso; roles: Rol; rolescorporativos: RolCorporativo; acciones: Accion; recursos: Recurso; operaciones: Operacion
}
/** Aviso en vivo del backend: qué entidad de la carta cambió (sin datos). */
export interface CartaEvent { entity: Entidad; operation: 'create' | 'update' | 'delete' | 'assignRoles'; id: string }
