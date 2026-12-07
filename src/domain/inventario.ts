import { FormError } from './errors'
import { cop } from './format'

/** Entidades del inventario; la clave interna es también el recurso de permisos y puede diferir de la URL pública. */
export type EntidadInventario = 'unidadesmedida' | 'insumos' | 'proveedores' | 'bodegas' | 'tiposmovimiento' | 'mezclas' | 'recetas' | 'existencias' | 'movimientosinventario'
export const urlInventario = (entity: EntidadInventario) => (entity === 'movimientosinventario' ? 'movimientos-inventario' : entity)

/** Tipos y reglas puras del inventario de insumos (ingredientes). Los productos de la carta no se cuentan: se descuentan sus insumos por receta. */
/** Sin `idBase` la unidad es base; con ella, 1 unidad = `factor` unidades de la base (kg → base g, factor 1000). */
export interface UnidadMedida { id: string; nombre: string; abreviatura: string; idBase: string | null; factor: number; estado: boolean }
/** Fórmula de una mezcla: insumos de una tanda, cuánto rinde (en la unidad de la mezcla) y en cuántas unidades se reparte. */
export interface FormulaMezcla { componentes: IngredienteReceta[]; rendimiento: number; unidades: number }
export interface Insumo { id: string; nombre: string; idUnidad: string | null; unidad: string; stockMinimo: number; estado: boolean; mezcla?: FormulaMezcla | null }
export interface CuerpoPreparacion { clientEventId: string; idInsumo: string; idSucursal: string; tandas: number; idEstacion?: string; idBodega?: string }
export interface IngredienteReceta { idInsumo: string; cantidad: number; idUnidad?: string | null }
/** Mezcla de recetas (colección propia); `idInsumo` es el insumo con el que se lleva su existencia. */
export interface Mezcla { id: string; nombre: string; idUnidad: string; componentes: IngredienteReceta[]; rendimiento: number; porciones: number; idInsumo: string; estado: boolean }
/** Mezcla asociada a una receta: cuántas porciones lleva un plato (máximo 1). */
export interface MezclaDeReceta { idMezcla: string; porciones: number }
/** Añade a cada insumo la fórmula de su mezcla, si lo es. */
export const conFormula = (insumos: Insumo[], mezclas: Mezcla[]): Insumo[] => insumos.map(insumo => {
  const propia = mezclas.find(item => item.idInsumo === insumo.id)
  return { ...insumo, mezcla: propia ? { componentes: propia.componentes, rendimiento: propia.rendimiento, unidades: propia.porciones } : null }
})
export interface Receta { mezclas?: MezclaDeReceta[]; id: string; nombre: string; preparacion: string; /** Meta de platos que se quiere poder preparar (0 = sin meta). */ objetivo: number; items: IngredienteReceta[]; estado: boolean }
/** A quién se le compra; las entradas de mercancía pueden indicar el proveedor. */
export interface Proveedor { id: string; nombre: string; nit: string; contacto: string; telefono: string; correo: string; direccion: string; estado: boolean }
/** Bodega con nombre de una sucursal: es un dato parametrizado, no existe ningún lugar implícito. */
/** `proveedores`: los únicos que pueden surtirla. */
export interface Bodega { id: string; idSucursal: string; nombre: string; descripcion: string; proveedores?: string[]; estado: boolean }
/** Proveedores activos asignados a la bodega indicada ('b:<id>'); sin bodega o sin asignados, ninguno. */
export function proveedoresDeBodega(proveedores: Proveedor[], bodegas: Bodega[], lugar: string): Proveedor[] {
  const asignados = lugar.startsWith('b:') ? bodegas.find(item => item.id === lugar.slice(2))?.proveedores ?? [] : []
  return proveedores.filter(item => item.estado && asignados.includes(item.id))
}
/** Existencia de un insumo en una estación o en una bodega. */
export interface Existencia { id: string; idSucursal: string; idEstacion: string | null; idBodega?: string | null; idInsumo: string; cantidad: number
  /** Peso total acumulado, en la unidad base `idUnidadPeso`. */
  peso?: number; /** Valor total en stock, en centavos. */ valor?: number; /** Unidades (bultos, piezas) que hay. */ unidades?: number; idUnidadPeso?: string | null; /** Unidad en que se registró el peso: la tabla lo muestra en ella. */ idUnidadVista?: string | null; estado: boolean }
/** Efecto de un tipo de movimiento: entrada suma, salida resta, ajuste fija la cantidad contada y traspaso mueve entre lugares. */
export type Naturaleza = 'entrada' | 'salida' | 'ajuste' | 'traspaso'
/** Tipo del catálogo parametrizable; `uso: 'consumo'` es el que usa el descuento automático y no se ofrece al registrar a mano. */
export interface TipoMovimiento { id: string; clave: string; etiqueta: string; naturaleza: Naturaleza; uso: 'manual' | 'consumo' | 'produccion'; estado: boolean }
export const NATURALEZAS: Record<Naturaleza, string> = { entrada: 'Entrada (suma)', salida: 'Salida (resta)', ajuste: 'Ajuste (deja la cantidad contada)', traspaso: 'Traspaso (mueve entre lugares)' }
/** Tipos que se ofrecen al registrar a mano. */
export const tiposManuales = (tipos: TipoMovimiento[]) => tipos.filter(item => item.estado && item.uso === 'manual')
/** Etiqueta de un movimiento: la del catálogo o, si el tipo ya no existe, su clave. */
export const etiquetaTipo = (clave: string, tipos: TipoMovimiento[]) => tipos.find(item => item.clave === clave)?.etiqueta ?? clave
export interface MovimientoInventario {
  id: string; tipo: string; idSucursal: string; idEstacion: string | null; idBodega?: string | null; idProveedor?: string | null; idInsumo: string; cantidad: number; saldo: number
  pesoUnitario?: number; pesoTotal?: number; idUnidadPeso?: string | null; idUnidadVista?: string | null
  costoUnitario?: number; valorTotal?: number; unidades?: number
  motivo: string; idUsuario: string | null; idOrden: string | null; createdAt?: string
}
export interface CuerpoMovimiento {
  clientEventId: string; tipo: string; idUnidad?: string; idSucursal: string; idInsumo: string; cantidad: number; motivo?: string
  /** Origen y destino: una estación o una bodega, nunca ambas. */
  pesoUnitario?: number; idUnidadPeso?: string; /** Lo pagado por toda la entrada, en centavos. */ costoTotal?: number; idProveedor?: string
  idEstacion?: string; idBodega?: string; idEstacionDestino?: string; idBodegaDestino?: string
}
/** Abreviatura vigente de un insumo: la del catálogo si la tiene, o la copia guardada. */
export const unidadDe = (insumo: Insumo | undefined, unidades: UnidadMedida[]) => unidades.find(item => item.id === insumo?.idUnidad)?.abreviatura ?? insumo?.unidad ?? ''
const raiz = (unidad: UnidadMedida) => unidad.idBase ?? unidad.id
/** Unidades en que se puede expresar una cantidad de este insumo: la suya y las que comparten su base (g y kg). */
export const compatibles = (insumo: Insumo | undefined, unidades: UnidadMedida[]) => {
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  return propia ? unidades.filter(item => item.estado && raiz(item) === raiz(propia)) : []
}
/** Texto de equivalencia, p. ej. «1 kg = 1000 g»; vacío si la unidad es base. */
export const equivalencia = (unidad: UnidadMedida | undefined, unidades: UnidadMedida[]) => {
  const base = unidad?.idBase ? unidades.find(item => item.id === unidad.idBase) : undefined
  return unidad && base ? `1 ${unidad.abreviatura} = ${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 6 }).format(unidad.factor)} ${base.abreviatura}` : ''
}
/** Un lugar se elige en un solo selector: '' = sin elegir, 'e:<id>' = estación, 'b:<id>' = bodega parametrizada. */
export const lugarEstacion = (id: string) => `e:${id}`
export const lugarBodega = (id: string) => `b:${id}`
const esBodega = (lugar: string) => lugar.startsWith('b:')
const idDeLugar = (lugar: string) => lugar.slice(2)
/** Campos del cuerpo para un lugar elegido (estación o bodega). */
export const origenDe = (lugar: string): Pick<CuerpoMovimiento, 'idEstacion' | 'idBodega'> => esBodega(lugar) ? { idBodega: idDeLugar(lugar) } : { idEstacion: idDeLugar(lugar) }
export const destinoDe = (lugar: string): Pick<CuerpoMovimiento, 'idEstacionDestino' | 'idBodegaDestino'> => esBodega(lugar) ? { idBodegaDestino: idDeLugar(lugar) } : { idEstacionDestino: idDeLugar(lugar) }
/** Nombre del lugar de una existencia o movimiento. */
export const nombreDeLugar = (fila: { idEstacion: string | null; idBodega?: string | null }, estaciones: { id: string; nombre: string }[], bodegas: Bodega[]) =>
  fila.idBodega ? bodegas.find(item => item.id === fila.idBodega)?.nombre ?? '—' : fila.idEstacion ? estaciones.find(item => item.id === fila.idEstacion)?.nombre ?? '—' : '—'
/** Identificador único para reintentar un registro sin duplicarlo. */
export const nuevoEvento = () => `mov-${crypto.randomUUID()}`
/** Cantidad sin residuos de coma flotante (4 decimales, igual que el servidor). */
export const formatoCantidad = (valor: number) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 4 }).format(valor)
export const bajoMinimo = (insumo: Insumo | undefined, cantidad: number) => Boolean(insumo && insumo.stockMinimo > 0 && cantidad <= insumo.stockMinimo)

/** Borrador del formulario de movimiento; `origen` y `destino` son un lugar (ver `lugarEstacion` / `lugarBodega`); vacío = sin elegir. `tipo` es la clave del catálogo. */
export interface BorradorMovimiento { tipo: string; idInsumo: string; origen: string; destino: string; cantidad: string; unidad: string; pesoUnitario: string; unidadPeso: string; /** Precio de cada unidad que entra, en centavos. */ precio: string; proveedor: string; motivo: string }
export const movimientoVacio = (idInsumo = '', tipo = ''): BorradorMovimiento => ({ tipo, idInsumo, origen: '', destino: '', cantidad: '', unidad: '', pesoUnitario: '', unidadPeso: '', precio: '', proveedor: '', motivo: '' })
/**
 * Texto de un peso guardado en su unidad base, convertido según las equivalencias parametrizadas: se usa la unidad
 * más grande en la que da al menos 1 (con 1 kg = 1000 g, 5000 g se lee «5 kg» y 500 g sigue en gramos).
 */
export function textoPeso(valor: number, idUnidad: string | null | undefined, unidades: UnidadMedida[]): string {
  const base = unidades.find(item => item.id === idUnidad)
  if (!base) return formatoCantidad(valor)
  const unidad = unidades.filter(item => item.estado && raiz(item) === raiz(base) && Math.abs(valor) * base.factor / item.factor >= 1).sort((a, b) => b.factor - a.factor)[0] ?? base
  return `${formatoCantidad(valor * base.factor / unidad.factor)} ${unidad.abreviatura}`
}
/** Cantidad en la unidad del insumo, convertida según las equivalencias: 0,6 l se lee «600 ml» y 5000 g, «5 kg». */
export function textoCantidad(cantidad: number, insumo: Insumo | undefined, unidades: UnidadMedida[]): string {
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  return propia ? textoPeso(cantidad * propia.factor, propia.idBase ?? propia.id, unidades) : `${formatoCantidad(cantidad)} ${insumo?.unidad ?? ''}`.trim()
}
/** Costo por la unidad pequeña de la medida («$ 20 / ml» aunque el insumo se cuente en litros), a partir del costo por unidad de stock. */
export function textoCostoPorMedida(costoPorStock: number, insumo: Insumo | undefined, unidades: UnidadMedida[]): string {
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  const base = propia && unidades.find(item => item.id === raiz(propia))
  return propia && base ? `${cop(costoPorStock / propia.factor)} / ${base.abreviatura}` : `${cop(costoPorStock)} / ${unidadDe(insumo, unidades)}`
}
/** Unidades que hay en una existencia y lo que contiene cada una, p. ej. «2 de 300 ml»; vacío si no se registraron. */
export function textoUnidades(fila: Pick<Existencia, 'unidades' | 'peso' | 'idUnidadPeso'>, unidades: UnidadMedida[]): string {
  if (!fila.unidades || fila.unidades <= 0) return ''
  if (!fila.peso) return formatoCantidad(fila.unidades)
  return `${formatoCantidad(fila.unidades)} de ${textoPeso(fila.peso / fila.unidades, fila.idUnidadPeso, unidades)}`
}
/**
 * Unidad en que se escribe el peso (o contenido) de cada unidad que entra, cuando el insumo se mide en una magnitud con
 * equivalencias: siempre la base (g aunque el insumo esté en kg, ml aunque esté en l). Sin equivalencias (piezas) devuelve
 * undefined y la unidad del peso se elige aparte.
 */
export function unidadPesoFija(insumo: Insumo | undefined, unidades: UnidadMedida[]): UnidadMedida | undefined {
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  if (!propia || unidades.filter(item => raiz(item) === raiz(propia)).length < 2) return undefined
  return unidades.find(item => item.id === raiz(propia)) ?? propia
}
/** Borrador con la unidad del peso que corresponde al insumo. */
export function conUnidadDePeso(d: BorradorMovimiento, insumo: Insumo | undefined, unidades: UnidadMedida[]): BorradorMovimiento {
  const fija = unidadPesoFija(insumo, unidades)
  return fija ? { ...d, unidadPeso: fija.id } : d
}
export interface ResumenEntrada {
  /** Lo que entra al inventario, en la unidad del insumo. */ stock: number
  /** true: el peso es de la misma magnitud que el insumo, así que entra unidades × peso; false: se cuentan las unidades. */ porContenido: boolean
  pesoTotal: number; unidadPeso: string
  /** Centavos: lo que se paga (precio × unidades) y a cuánto queda cada unidad de stock; null sin precio. */ total: number | null; costoPorStock: number | null
}
/** Cuentas de la entrada que se está escribiendo (el servidor aplica la misma regla); null mientras falten unidades o peso. */
export function entradaBorrador(d: BorradorMovimiento, insumo: Insumo | undefined, unidades: UnidadMedida[]): ResumenEntrada | null {
  const cuantas = Number(d.cantidad)
  const contenido = Number(d.pesoUnitario)
  const unidadPeso = unidades.find(item => item.id === d.unidadPeso)
  if (!insumo || !unidadPeso || !(cuantas > 0) || !(contenido > 0)) return null
  const propia = unidades.find(item => item.id === insumo.idUnidad)
  const porContenido = Boolean(propia && raiz(propia) === raiz(unidadPeso))
  const stock = porContenido && propia ? cuantas * contenido * unidadPeso.factor / propia.factor : cuantas
  const precio = Number(d.precio)
  const total = d.precio.trim() !== '' && precio >= 0 ? Math.round(precio * cuantas) : null
  return { stock, porContenido, pesoTotal: cuantas * contenido, unidadPeso: unidadPeso.abreviatura, total, costoPorStock: total === null ? null : total / stock }
}
/** Existencia disponible del insumo en el lugar de origen (0 si nunca tuvo movimientos), en la unidad de stock del insumo. */
export function disponibleEn(existencias: Existencia[], idSucursal: string, lugar: string, idInsumo: string): number {
  if (!lugar) return 0
  const estacion = lugar.startsWith('e:') ? lugar.slice(2) : null
  const bodega = lugar.startsWith('b:') ? lugar.slice(2) : null
  return existencias.find(item => item.idSucursal === idSucursal && item.idInsumo === idInsumo && (item.idEstacion ?? null) === estacion && (item.idBodega ?? null) === bodega)?.cantidad ?? 0
}
/** Cantidad del borrador expresada en la unidad de stock del insumo (la unidad elegida puede ser g o kg, por ejemplo). */
export function cantidadEnStock(d: BorradorMovimiento, insumo: Insumo | undefined, unidades: UnidadMedida[]): number {
  const cantidad = Number(d.cantidad)
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  const elegida = unidades.find(item => item.id === (d.unidad || insumo?.idUnidad))
  return propia && elegida ? cantidad * elegida.factor / propia.factor : cantidad
}
/** Costo promedio por unidad de stock de una existencia (valor ÷ cantidad), en centavos; null si no hay costo o stock. */
export const costoPromedio = (fila: Pick<Existencia, 'cantidad' | 'valor'>): number | null => fila.valor && fila.cantidad > 0 ? fila.valor / fila.cantidad : null
/** Salidas y traspasos no pueden superar lo disponible; lanza FormError con las cifras. */
export function validarDisponible(d: BorradorMovimiento, naturaleza: Naturaleza | undefined, insumo: Insumo | undefined, unidades: UnidadMedida[], disponible: number) {
  if (naturaleza !== 'salida' && naturaleza !== 'traspaso') return
  const pedida = cantidadEnStock(d, insumo, unidades)
  if (Number.isFinite(pedida) && pedida > disponible + 1e-9) {
    const unidad = unidadDe(insumo, unidades)
    throw new FormError(`No hay suficiente ${insumo?.nombre ?? 'insumo'}: disponible ${formatoCantidad(disponible)} ${unidad} y se pidieron ${formatoCantidad(pedida)} ${unidad}.`)
  }
}
/** Máximo de una mezcla por unidad vendida (una porción: rendimiento ÷ unidades), en la unidad indicada; null si el insumo no es mezcla. */
export function porcionMaxima(insumo: Insumo | undefined, idUnidad: string | null | undefined, unidades: UnidadMedida[]): { cantidad: number; abreviatura: string } | null {
  if (!insumo?.mezcla) return null
  const porStock = insumo.mezcla.rendimiento / (insumo.mezcla.unidades || 1)
  const propia = unidades.find(item => item.id === insumo.idUnidad)
  const elegida = unidades.find(item => item.id === (idUnidad || insumo.idUnidad))
  const cantidad = propia && elegida ? porStock * propia.factor / elegida.factor : porStock
  return { cantidad: Math.round(cantidad * 10000) / 10000, abreviatura: elegida?.abreviatura ?? insumo.unidad }
}
/** Mensaje si alguna mezcla pasa de una porción; null si todo cabe. */
export function excesoDePorcion(items: { idInsumo: string; cantidad: number | string; idUnidad?: string | null }[], insumos: Insumo[], unidades: UnidadMedida[]): string | null {
  for (const item of items) {
    const insumo = insumos.find(row => row.id === item.idInsumo)
    const maximo = porcionMaxima(insumo, item.idUnidad, unidades)
    if (maximo && Number(item.cantidad) > maximo.cantidad + 1e-9) return `«${insumo?.nombre}» admite máximo una porción: ${formatoCantidad(maximo.cantidad)} ${maximo.abreviatura}.`
  }
  return null
}
/** Mensaje si algún ingrediente está incompleto (sin insumo o sin cantidad > 0); null si todo está bien. `obligatorios` exige al menos uno. */
export function ingredientesInvalidos(items: IngredienteReceta[], obligatorios = false): string | null {
  if (obligatorios && items.length === 0) return 'Cada ingrediente necesita un insumo y una cantidad mayor que cero.'
  return items.some(fila => !fila.idInsumo || !(fila.cantidad > 0)) ? 'Cada ingrediente necesita un insumo y una cantidad mayor que cero.' : null
}
/** Ingredientes listos para enviar: la unidad solo viaja si se eligió una. */
export const limpiarIngredientes = (items: IngredienteReceta[]): IngredienteReceta[] => items.map(({ idUnidad, ...fila }) => (idUnidad ? { ...fila, idUnidad } : fila))
/** Cuerpo para registrar el movimiento; lanza FormError con un mensaje claro si falta algo. */
export function cuerpoMovimiento(d: BorradorMovimiento, naturaleza: Naturaleza | undefined, idSucursal: string, insumo: Insumo | undefined): CuerpoMovimiento {
  const cantidad = Number(d.cantidad)
  if (!d.tipo || !naturaleza) throw new FormError('Elige el tipo de movimiento.')
  if (!d.origen) throw new FormError('Elige la bodega.')
  if (naturaleza === 'traspaso' && !d.destino) throw new FormError('Elige el lugar al que llega.')
  if (naturaleza === 'traspaso' && d.origen === d.destino) throw new FormError('El origen y el destino deben ser distintos.')
  if (!d.idInsumo || d.cantidad === '' || !Number.isFinite(cantidad)) throw new FormError('Elige el insumo y escribe la cantidad.')
  const peso = Number(d.pesoUnitario)
  // Al entrar mercancía el peso por unidad y su unidad son obligatorios; la unidad hace la conversión a la del insumo.
  const conPeso = naturaleza === 'entrada'
  if (conPeso && !(cantidad > 0)) throw new FormError('Escribe cuántas unidades entran.')
  if (conPeso && d.pesoUnitario === '') throw new FormError('Escribe el peso de cada unidad (por ejemplo 500).')
  if (conPeso && !(peso > 0)) throw new FormError('El peso de cada unidad debe ser mayor que cero.')
  if (conPeso && !d.unidadPeso) throw new FormError('Elige la unidad del peso.')
  const precio = Number(d.precio)
  if (conPeso && (d.precio.trim() === '' || !Number.isInteger(precio) || precio < 0)) throw new FormError('Escribe el precio de cada unidad, en centavos (0 si no tuvo costo).')
  if (conPeso && !d.proveedor) throw new FormError('Elige el proveedor.')
  return {
    clientEventId: nuevoEvento(), tipo: d.tipo, idSucursal, idInsumo: d.idInsumo, cantidad,
    ...(conPeso ? { pesoUnitario: peso, idUnidadPeso: d.unidadPeso, costoTotal: Math.round(precio * cantidad), idProveedor: d.proveedor } : {}),
    ...(!conPeso && d.unidad && d.unidad !== insumo?.idUnidad ? { idUnidad: d.unidad } : {}), motivo: d.motivo.trim() || undefined,
    ...origenDe(d.origen), ...(naturaleza === 'traspaso' ? destinoDe(d.destino) : {}),
  }
}
