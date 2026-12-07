import { useEffect, useSyncExternalStore } from 'react'
import { useServices } from '../context/services'
import { completarCorporativo, cssResponsive, tituloPagina, variablesTema } from '../domain/corporativo'
import type { Corporativo } from '../domain/corporativo'
import { fijarZonaEmpresa } from '../domain/zonas'

/** Identidad corporativa compartida: la leen el encabezado, el preloader y el tema de toda la aplicación. */
let actual: Corporativo = completarCorporativo(null)
const oyentes = new Set<() => void>()
let tituloVista = ''
/** Título de la vista actual: se combina con el nombre de la empresa en la pestaña del navegador. */
export function fijarTituloVista(titulo: string) { tituloVista = titulo; document.title = tituloPagina(actual, tituloVista) }
export function aplicarCorporativo(config: Corporativo) {
  actual = config
  fijarZonaEmpresa(config.zonaHoraria)
  const raiz = document.documentElement
  for (const [nombre, valor] of Object.entries(variablesTema(config.colores))) raiz.style.setProperty(nombre, valor)
  let estilo = document.getElementById('responsive-corporativo')
  if (!estilo) { estilo = document.createElement('style'); estilo.id = 'responsive-corporativo'; document.head.append(estilo) }
  estilo.textContent = cssResponsive(config.responsive)
  document.head.append(estilo) // al final del <head>, para que sea la última hoja en cargarse
  document.title = tituloPagina(config, tituloVista)
  oyentes.forEach(oyente => oyente())
}
if (typeof document !== 'undefined') aplicarCorporativo(actual)
const suscribir = (oyente: () => void) => { oyentes.add(oyente); return () => { oyentes.delete(oyente) } }
export const useCorporativo = () => useSyncExternalStore(suscribir, () => actual)

/** Carga la identidad al abrir la aplicación y la refresca cuando alguien la modifica. Se usa una sola vez, en App. */
export function useCargarCorporativo() {
  const { vitrina, realtime } = useServices()
  useEffect(() => {
    const controller = new AbortController()
    const cargar = () => vitrina.corporativo(controller.signal).then(data => { if (!controller.signal.aborted) aplicarCorporativo(completarCorporativo(data)) }).catch(() => undefined)
    void cargar()
    const quitar = realtime.onCartaChanged(event => { if (!event || event.entity === 'corporativo') void cargar() })
    // Vista previa en vivo de quien está ajustando la identidad (sin esperar a que se guarde); la propia sesión ya la aplicó.
    const quitarPrevia = realtime.onVistaPrevia((config, origen) => { if (origen !== realtime.clienteId) aplicarCorporativo(completarCorporativo(config as Partial<Corporativo>)) })
    return () => { controller.abort(); quitar(); quitarPrevia() }
  }, [vitrina, realtime])
}
