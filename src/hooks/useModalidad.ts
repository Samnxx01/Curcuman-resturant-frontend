import { useState } from 'react'
import { modalidadVigente } from '../domain/modalidad'
import type { Modalidad } from '../domain/models'

const CLAVE = 'curcuma.modalidad'
const leer = (): string | null => { try { return localStorage.getItem(CLAVE) } catch { return null } }
const escribir = (valor: string | null) => { try { if (valor) localStorage.setItem(CLAVE, valor); else localStorage.removeItem(CLAVE) } catch { /* sin almacenamiento: solo vale en esta visita */ } }

/** Modalidad elegida al entrar a la carta; se recuerda en este navegador y deja de valer si la empresa la desactiva o la elimina. */
export function useModalidad(activas: Modalidad[]) {
  const [clave, setClave] = useState<string | null>(leer)
  return { modalidad: modalidadVigente(clave, activas), elegir: (valor: Modalidad) => { escribir(valor.clave); setClave(valor.clave) }, cambiar: () => { escribir(null); setClave(null) } }
}
