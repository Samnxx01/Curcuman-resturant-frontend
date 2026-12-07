import { useServices } from '../context/services'
import type { EntidadInventario } from '../domain/inventario'
import { useEntidadCrud } from './useEntidadCrud'
import type { OpcionesCrud } from './useEntidadCrud'

const nombres: Record<EntidadInventario, string> = { unidadesmedida: 'Unidad', insumos: 'Insumo', proveedores: 'Proveedor', bodegas: 'Bodega', tiposmovimiento: 'Tipo de movimiento', mezclas: 'Mezcla', recetas: 'Receta', existencias: 'Existencia', movimientosinventario: 'Movimiento' }

/** CRUD de una entidad del inventario; el kárdex también se recarga cuando cambian las existencias. */
export const useInventarioCrud = <T,>(entity: EntidadInventario, token: string, opciones: OpcionesCrud = {}) =>
  useEntidadCrud<EntidadInventario, T>(useServices().inventario, nombres, entity, token, { ...opciones, tambien: entity === 'movimientosinventario' ? ['existencias'] : opciones.tambien })
