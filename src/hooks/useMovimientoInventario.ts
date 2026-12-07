import { useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import { conUnidadDePeso, cuerpoMovimiento, disponibleEn, movimientoVacio, validarDisponible } from '../domain/inventario'
import type { BorradorMovimiento, Existencia, Insumo, TipoMovimiento, UnidadMedida } from '../domain/inventario'
import { useNotifier } from './useToasts'

/** Estado y envío del formulario de movimientos de inventario (entrada, merma, ajuste, traspaso). */
export function useMovimientoInventario(token: string, idSucursal: string, insumos: Insumo[], existencias: Existencia[], unidades: UnidadMedida[], tipos: TipoMovimiento[]) {
  const { inventario } = useServices()
  const notifier = useNotifier()
  const [draft, setDraft] = useState<BorradorMovimiento>(() => movimientoVacio())
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const naturaleza = tipos.find(item => item.clave === draft.tipo)?.naturaleza
  const disponible = disponibleEn(existencias, idSucursal, draft.origen, draft.idInsumo)
  async function registrar() {
    setEnviando(true)
    try {
      const insumo = insumos.find(item => item.id === draft.idInsumo)
      const cuerpo = cuerpoMovimiento(conUnidadDePeso(draft, insumo, unidades), naturaleza, idSucursal, insumo)
      // Se valida contra lo disponible que ya se leyó (GET de existencias) antes de molestar al servidor, que vuelve a comprobarlo.
      validarDisponible(draft, naturaleza, insumo, unidades, disponible)
      await inventario.registrarMovimiento(token, cuerpo)
      setError(''); setDraft(movimientoVacio(draft.idInsumo, draft.tipo)); notifier.show('ok', 'Movimiento registrado')
    } catch (cause) { const message = errorMessage(cause); setError(message); notifier.show('error', message) } finally { setEnviando(false) }
  }
  return {
    draft, error, enviando, registrar, disponible, naturaleza,
    set: (patch: Partial<BorradorMovimiento>) => setDraft(current => ({ ...current, ...patch })),
    reiniciar: () => setDraft(movimientoVacio()),
  }
}
