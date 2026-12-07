import { FormError } from './errors'
import { hoyEnBogota } from './format'
import { requireInt } from './validation'
import { isValidPath } from './routes'
import type { Categoria, MenuDia, Modalidad, Producto, Variante, RolCorporativo, RutaSeguridad, TipoAcceso } from './models'

const stockPayload = (value: string): number | null => {
  if (value.trim() === '') return null
  const stock = requireInt(value, 'El stock disponible')
  if (stock > 1000000) throw new FormError('El stock no puede superar 1.000.000.')
  return stock
}

export interface Draft { id: string | null }

/** Orden autoincremental: el mayor existente + 1 (1 si aún no hay registros). */
export const siguienteOrden = (rows: { orden: number }[]): number => rows.reduce((mayor, row) => Math.max(mayor, row.orden), 0) + 1
/** Valor que muestra el campo «Orden»: lo escrito o, si está vacío, el siguiente número automático. */
export const ordenMostrado = (escrito: string, rows: { orden: number }[]): string => escrito.trim() === '' ? String(siguienteOrden(rows)) : escrito

export interface CategoriaDraft extends Draft { nombre: string; descripcion: string; orden: string; esEspecialidad: boolean; estado: boolean }
export const categoriaVacia = (): CategoriaDraft => ({ id: null, nombre: '', descripcion: '', orden: '', esEspecialidad: true, estado: true })
export const categoriaToDraft = (row: Categoria): CategoriaDraft => ({ id: row.id, nombre: row.nombre, descripcion: row.descripcion, orden: String(row.orden), esEspecialidad: row.esEspecialidad, estado: row.estado })
/** Al crear, el orden lo asigna el servidor (siguiente número); solo se envía al editar. */
export const categoriaPayload = (d: CategoriaDraft) => ({ nombre: d.nombre, descripcion: d.descripcion, esEspecialidad: d.esEspecialidad, estado: d.estado })

export interface ModalidadDraft extends Draft { titulo: string; detalle: string; orden: string; estado: boolean }
export const modalidadVacia = (): ModalidadDraft => ({ id: null, titulo: '', detalle: '', orden: '', estado: true })
export const modalidadToDraft = (row: Modalidad): ModalidadDraft => ({ id: row.id, titulo: row.titulo, detalle: row.detalle, orden: String(row.orden), estado: row.estado })
export const modalidadPayload = (d: ModalidadDraft) => ({ titulo: d.titulo, detalle: d.detalle, estado: d.estado })

export interface RolCorporativoDraft extends Draft { nombre: string; descripcion: string; estado: boolean; porDefecto: boolean }
export const rolCorporativoVacio = (): RolCorporativoDraft => ({ id: null, nombre: '', descripcion: '', estado: true, porDefecto: false })
export const rolCorporativoToDraft = (row: RolCorporativo): RolCorporativoDraft => ({ id: row.id, nombre: row.nombre, descripcion: row.descripcion, estado: row.estado, porDefecto: row.porDefecto })
export const rolCorporativoPayload = (d: RolCorporativoDraft) => ({ nombre: d.nombre, descripcion: d.descripcion, estado: d.estado, porDefecto: d.porDefecto })

export interface ProductoDraft extends Draft {
  stock: string;
  nombre: string; descripcion: string; precio: string; idCategoria: string; idReceta: string; orden: string
  nuevo: boolean; estado: boolean; imagen: string; adicionales: AdicionalDraft[]
}
/** Adicional elegido (check) de un insumo: cuánto descuenta, en qué unidad y su precio extra manual en centavos. */
export interface AdicionalDraft { idInsumo: string; cantidad: string; idUnidad: string; precio: string }
export const adicionalVacio = (idInsumo: string, idUnidad: string): AdicionalDraft => ({ idInsumo, cantidad: '1', idUnidad, precio: '0' })
export const adicionalesToDraft = (items: Variante[]): AdicionalDraft[] => items.filter(item => item.idInsumo)
  .map(item => ({ idInsumo: item.idInsumo ?? '', cantidad: String(item.cantidad ?? 1), idUnidad: item.idUnidad ?? '', precio: String(item.precioAdicional) }))
export function adicionalesPayload(items: AdicionalDraft[]): Variante[] {
  return items.map(item => {
    const cantidad = Number(item.cantidad)
    if (item.cantidad.trim() === '' || !(cantidad > 0)) throw new FormError('La cantidad de cada adicional debe ser mayor que cero.')
    if (!item.idUnidad) throw new FormError('Elige la unidad de cada adicional.')
    return { nombre: '', idInsumo: item.idInsumo, cantidad, idUnidad: item.idUnidad, precioAdicional: requireInt(item.precio, 'El precio del adicional') }
  })
}
export const productoVacio = (): ProductoDraft => ({ stock: '', id: null, nombre: '', descripcion: '', precio: '', idCategoria: '', idReceta: '', orden: '', nuevo: false, estado: true, imagen: '', adicionales: [] })
export const productoToDraft = (row: Producto): ProductoDraft => ({ stock: row.stock == null ? '' : String(row.stock), id: row.id, nombre: row.nombre, descripcion: row.descripcion, precio: String(row.precio),
  idCategoria: row.idCategoria ?? '', idReceta: row.idReceta ?? '', orden: String(row.orden), nuevo: row.nuevo, estado: row.estado, imagen: row.imagen, adicionales: adicionalesToDraft(row.variantes) })
export function productoPayload(d: ProductoDraft) {
  const { id, adicionales, orden, ...fields } = d
  void id; void orden // El orden lo administra el servidor y no viaja en el payload.
  // El nombre de cada adicional lo pone el servidor a partir del insumo.
  return { ...fields, stock: stockPayload(d.stock), idCategoria: d.idCategoria || null, idReceta: d.idReceta || null, precio: requireInt(d.precio, 'El precio'), variantes: adicionalesPayload(adicionales).map(({ nombre, ...resto }) => { void nombre; return resto }) }
}

/** Opción del menú: un producto existente (de él salen nombre y adicionales) con su descripción, acompañamiento y el precio del menú, en centavos. */
export interface CambioDraft extends AdicionalDraft { idInsumoOrigen: string }
export interface OpcionDraft { cambios: CambioDraft[]; adicionales: AdicionalDraft[] | null; stock: string; orden: string; idProducto: string; descripcion: string; idsAcompanamiento: string[]; precio: string }
export interface MenuDraft extends Draft { fecha: string; nota: string; estado: boolean; opciones: OpcionDraft[] }
export const opcionVacia = (orden: number): OpcionDraft => ({ cambios: [], adicionales: null, stock: '', orden: String(orden), idProducto: '', descripcion: '', idsAcompanamiento: [], precio: '' })
export const menuVacio = (): MenuDraft => ({ id: null, fecha: hoyEnBogota(), nota: '', estado: true, opciones: [opcionVacia(1)] })
export const menuToDraft = (row: MenuDia): MenuDraft => ({ id: row.id, fecha: row.fecha, nota: row.nota, estado: row.estado,
  opciones: row.opciones.map(item => ({ cambios: (item.cambios ?? []).flatMap(cambio => adicionalesToDraft([cambio]).map(fila => ({ ...fila, idInsumoOrigen: cambio.idInsumoOrigen }))), adicionales: adicionalesToDraft(item.variantes), stock: item.stock == null ? '' : String(item.stock), orden: String(item.orden), idProducto: item.idProducto ?? '', descripcion: item.descripcion,
    idsAcompanamiento: item.idsAcompanamiento ?? [], precio: String(item.precio) })) })
export function menuPayload(d: MenuDraft) {
  if (d.opciones.length === 0) throw new FormError('Agrega al menos una opción.')
  if (d.opciones.some(item => !item.idProducto)) throw new FormError('Elige el producto de cada opción.')
  return { fecha: d.fecha, nota: d.nota, estado: d.estado, opciones: d.opciones.map(item => ({
    cambios: item.cambios.map(cambio => ({ ...adicionalesPayload([cambio]).map(({ nombre, ...resto }) => { void nombre; return resto })[0], idInsumoOrigen: cambio.idInsumoOrigen })),
    stock: stockPayload(item.stock), idProducto: item.idProducto, descripcion: item.descripcion,
    ...(item.adicionales === null ? {} : { variantes: adicionalesPayload(item.adicionales).map(({ nombre, ...resto }) => { void nombre; return resto }) }),
    idsAcompanamiento: item.idsAcompanamiento, precio: requireInt(item.precio, 'El precio de la opción') })) }
}
/** Al elegir el producto, la opción hereda su descripción y su precio si aún no se escribieron; ambos siguen siendo editables. */
export const opcionDesdeProducto = (opcion: OpcionDraft, producto: Producto | undefined): Partial<OpcionDraft> =>
  ({ cambios: [], adicionales: producto ? adicionalesToDraft(producto.variantes) : null, idProducto: producto?.id ?? '', idsAcompanamiento: [], ...(producto && !opcion.descripcion ? { descripcion: producto.descripcion } : {}), ...(producto && !opcion.precio ? { precio: String(producto.precio) } : {}) })
export const agregarOpcion = (d: MenuDraft): MenuDraft => ({ ...d, opciones: [...d.opciones, opcionVacia(d.opciones.length + 1)] })
export const quitarOpcion = (d: MenuDraft, index: number): MenuDraft => ({ ...d, opciones: d.opciones.filter((_, i) => i !== index) })
export const editarOpcion = (d: MenuDraft, index: number, patch: Partial<OpcionDraft>): MenuDraft =>
  ({ ...d, opciones: d.opciones.map((item, i) => i === index ? { ...item, ...patch } : item) })

/** Valor del selector para escribir un componente que aún no existe. */
export const COMPONENTE_NUEVO = '__nuevo__'
const NOMBRE_COMPONENTE = /^[A-Z][A-Za-z0-9]{1,99}$/
export interface RutaDraft extends Draft { componente: string; componenteNuevo: string; path: string; titulo: string; idTiposAcceso: string[]; estado: boolean; mostrarEnMenu: boolean }
export const rutaVacia = (): RutaDraft => ({ id: null, componente: '', componenteNuevo: '', path: '', titulo: '', idTiposAcceso: [], estado: true, mostrarEnMenu: true })
export const rutaToDraft = (row: RutaSeguridad): RutaDraft => ({ id: row.id, componente: row.componente, componenteNuevo: '', path: row.path, titulo: row.titulo, idTiposAcceso: [...row.idTiposAcceso], estado: row.estado, mostrarEnMenu: row.mostrarEnMenu !== false })
export const alternarTipoAcceso = (d: RutaDraft, id: string): RutaDraft =>
  ({ ...d, idTiposAcceso: d.idTiposAcceso.includes(id) ? d.idTiposAcceso.filter(item => item !== id) : [...d.idTiposAcceso, id] })
export const nombresTipos = (ids: string[], tipos: TipoAcceso[]) => ids.map(id => tipos.find(tipo => tipo.id === id)?.nombre ?? '—').join(' + ') || '—'
export function rutaPayload(d: RutaDraft) {
  const componente = d.componente === COMPONENTE_NUEVO ? d.componenteNuevo.trim() : d.componente
  if (!componente) throw new FormError('Elige el componente de la pantalla o escribe su nombre.')
  if (!NOMBRE_COMPONENTE.test(componente)) throw new FormError('El nombre del componente debe empezar con mayúscula y usar solo letras y números (ej. PedidosPage).')
  if (!isValidPath(d.path)) throw new FormError('La ruta debe empezar por "/" y no tener espacios, "?" ni "#".')
  if (!d.titulo.trim()) throw new FormError('El título es obligatorio.')
  if (d.idTiposAcceso.length === 0) throw new FormError('Elige al menos un tipo de acceso.')
  return { componente, path: d.path, titulo: d.titulo.trim(), idTiposAcceso: [...new Set(d.idTiposAcceso)], estado: d.estado, mostrarEnMenu: d.mostrarEnMenu }
}

/** El backend solo admite estos tres códigos de tipo de acceso. */
export const CODIGOS_ACCESO = [
  { codigo: 'publica', nombre: 'Pública' }, { codigo: 'hibrida', nombre: 'Híbrida' }, { codigo: 'privada', nombre: 'Privada' },
] as const
export interface TipoAccesoDraft { nombre: string; codigo: string }
export const tipoAccesoVacio = (): TipoAccesoDraft => ({ nombre: '', codigo: '' })
export const codigosFaltantes = (existentes: TipoAcceso[]) => CODIGOS_ACCESO.filter(item => !existentes.some(tipo => tipo.codigo === item.codigo))
export const nombreSugerido = (codigo: string) => CODIGOS_ACCESO.find(item => item.codigo === codigo)?.nombre ?? ''
export function tipoAccesoPayload(d: TipoAccesoDraft) {
  if (!CODIGOS_ACCESO.some(item => item.codigo === d.codigo)) throw new FormError('Elige el código del tipo de acceso.')
  if (!d.nombre.trim()) throw new FormError('El nombre del tipo de acceso es obligatorio.')
  return { nombre: d.nombre.trim(), codigo: d.codigo, estado: true }
}
/** Extrae el id del registro creado de la respuesta `{ data: { id } }`. */
export const createdId = (response: unknown): string | null => {
  const id = (response as { data?: { id?: unknown } } | null)?.data?.id
  return typeof id === 'string' ? id : null
}
