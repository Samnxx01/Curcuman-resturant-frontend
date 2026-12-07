import { useServices } from '../context/services'
import type { EntidadEstacion } from '../domain/estaciones'
import { useEntidadCrud } from './useEntidadCrud'

const nombres: Record<EntidadEstacion, string> = { sucursales: 'Sucursal', estadosflujo: 'Estado', transiciones: 'Transición', reglasestacion: 'Regla', estaciones: 'Estación', pedidos: 'Pedido' }

/** CRUD de una entidad del motor de estaciones. */
export const useEstacionesCrud = <T,>(entity: EntidadEstacion, token: string) => useEntidadCrud<EntidadEstacion, T>(useServices().estaciones, nombres, entity, token)
