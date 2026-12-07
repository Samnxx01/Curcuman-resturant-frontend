import { useSyncExternalStore } from 'react'

/** Parámetro de la URL con el que una pestaña nueva abre la carta ya filtrada a una especialidad. */
export const PARAMETRO_ESPECIALIDAD = 'especialidad'

/** Una categoría de la carta como entrada del menú de navegación: `id` identifica la categoría. */
export interface Especialidad { id: string; nombre: string }

/**
 * Las categorías de la carta pública se muestran como «Especialidades» en la barra de navegación. La carta las publica aquí mientras está
 * abierta y solo lista los platos de la especialidad que la persona abre desde el menú.
 */
interface Estado { lista: Especialidad[]; seleccionada: string | null }
let estado: Estado = { lista: [], seleccionada: null }
const oyentes = new Set<() => void>()
const emitir = (siguiente: Estado) => { estado = siguiente; oyentes.forEach(oyente => oyente()) }
export const publicarEspecialidades = (lista: Especialidad[]) => emitir({ lista, seleccionada: lista.some(item => item.id === estado.seleccionada) ? estado.seleccionada : null })
export const seleccionarEspecialidad = (id: string | null) => emitir({ ...estado, seleccionada: id })
const suscribir = (oyente: () => void) => { oyentes.add(oyente); return () => { oyentes.delete(oyente) } }
export const useEspecialidades = () => useSyncExternalStore(suscribir, () => estado)
