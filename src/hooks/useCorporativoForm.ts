import { useEffect, useRef, useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import { completarCorporativo, corporativoBase, corporativoPayload } from '../domain/corporativo'
import type { Corporativo } from '../domain/corporativo'
import { createdId } from '../domain/forms'
import { imagenComoDataUrl } from '../services/imagenes'
import { aplicarCorporativo } from './useCorporativo'
import { useCrud } from './useCrud'
import { useNotifier } from './useToasts'

export type EstadoGuardado = { tipo: 'ocioso' | 'guardando' | 'guardado' | 'error'; mensaje: string }
const ESPERA_MS = 800

/**
 * Edita la identidad corporativa (un único registro). Guarda sola, sin botón: cada cambio válido se envía tras una breve pausa
 * y se aplica a toda la aplicación. La primera vez crea el registro y después lo actualiza.
 */
export function useCorporativoForm(token: string) {
  const { gestion, realtime } = useServices()
  const crud = useCrud('corporativo', token)
  const notifier = useNotifier()
  const guardado = crud.rows[0] ?? null
  // `editado` guarda lo que la persona cambió; mientras sea null se muestra lo guardado.
  const [editado, setEditado] = useState<Corporativo | null>(null)
  const [estado, setEstado] = useState<EstadoGuardado>({ tipo: 'ocioso', mensaje: '' })
  const draft = editado ?? completarCorporativo(guardado)
  const idGuardado = useRef<string | null>(null)
  const cola = useRef<Promise<void>>(Promise.resolve())
  const editar = (cambio: (actual: Corporativo) => Corporativo) => setEditado(cambio(draft))

  // Un valor inválido (color a medio escribir, puntos desordenados) no se envía: se explica en pantalla y se espera la corrección.
  let invalido = ''
  if (editado) { try { corporativoPayload(editado) } catch (cause) { invalido = errorMessage(cause) } }

  // Vista previa en vivo: cada ajuste se ve al instante aquí y en las demás pantallas abiertas, antes y sin depender del guardado.
  useEffect(() => {
    if (!editado || invalido) return
    const temporizador = setTimeout(() => { aplicarCorporativo(editado); realtime.emitirVistaPrevia(token, corporativoPayload(editado)) }, 60)
    return () => clearTimeout(temporizador)
  }, [editado, invalido, realtime, token])

  useEffect(() => {
    if (!editado || invalido) return
    const idInicial = guardado?.id ?? null
    const temporizador = setTimeout(() => {
      // Los guardados van en fila: así la primera creación termina (y entrega su id) antes del siguiente envío.
      cola.current = cola.current.then(async () => {
        setEstado({ tipo: 'guardando', mensaje: 'Guardando…' })
        try {
          const respuesta = await gestion.save('corporativo', token, idGuardado.current ?? idInicial, corporativoPayload(editado))
          idGuardado.current ??= createdId(respuesta)
          aplicarCorporativo(editado)
          setEstado({ tipo: 'guardado', mensaje: 'Cambios guardados' })
          notifier.show('ok', 'Identidad corporativa guardada')
        } catch (cause) { const mensaje = errorMessage(cause); setEstado({ tipo: 'error', mensaje }); notifier.show('error', mensaje) }
      })
    }, ESPERA_MS)
    return () => clearTimeout(temporizador)
  }, [editado, invalido, guardado?.id, gestion, token, notifier])

  const resumen: EstadoGuardado = invalido ? { tipo: 'error', mensaje: `Sin guardar: ${invalido}` } : estado
  return {
    draft, loading: crud.loading, error: crud.error, estado: resumen,
    cambiar: (patch: Partial<Corporativo>) => editar(actual => ({ ...actual, ...patch })),
    cambiarColores: (patch: Partial<Corporativo['colores']>) => editar(actual => ({ ...actual, colores: { ...actual.colores, ...patch } })),
    cambiarLogo: (patch: Partial<Corporativo['logo']>) => editar(actual => ({ ...actual, logo: { ...actual.logo, ...patch } })),
    /** Reduce la imagen elegida y la guarda como logo; los errores se muestran como aviso. */
    subirLogo: async (archivo: File) => {
      try { const imagen = await imagenComoDataUrl(archivo); editar(actual => ({ ...actual, logo: { ...actual.logo, imagen } })) }
      catch (cause) { notifier.show('error', errorMessage(cause)) }
    },
    cambiarPrecarga: (patch: Partial<Corporativo['precarga']>) => editar(actual => ({ ...actual, precarga: { ...actual.precarga, ...patch } })),
    cambiarResponsive: (patch: Partial<Corporativo['responsive']>) => editar(actual => ({ ...actual, responsive: { ...actual.responsive, ...patch } })),
    restablecer: () => editar(actual => ({ ...corporativoBase(), id: actual.id, nombre: actual.nombre, eslogan: actual.eslogan })),
  }
}
