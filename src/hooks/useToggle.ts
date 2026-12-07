import { useEffect, useState } from 'react'

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  return { on, open: () => setOn(true), close: () => setOn(false), toggle: () => setOn(value => !value) }
}

const leer = (clave: string): string | null => { try { return sessionStorage.getItem(clave) } catch { return null } }
const escribir = (clave: string, valor: string | null) => { try { if (valor === null) sessionStorage.removeItem(clave); else sessionStorage.setItem(clave, valor) } catch { /* sin almacenamiento: no se persiste */ } }

/** Igual que useToggle, pero recuerda si estaba abierto: tras recargar la página el modal se reabre solo. */
export function usePersistedToggle(clave: string) {
  const [on, setOn] = useState(() => leer(clave) === '1')
  const fijar = (valor: boolean) => { escribir(clave, valor ? '1' : null); setOn(valor) }
  // Al salir de la pantalla (no al recargar) se olvida; si vuelve a montarse abierto, se vuelve a recordar.
  useEffect(() => { if (on) escribir(clave, '1'); return () => escribir(clave, null) }, [on, clave])
  return { on, open: () => fijar(true), close: () => fijar(false) }
}

/** Valor de texto (por ejemplo una pestaña) que sobrevive a una recarga de la página. */
export function usePersistedValue<T extends string>(clave: string, inicial: T, validos: readonly T[]) {
  const [valor, setValor] = useState<T>(() => { const guardado = leer(clave); return validos.find(item => item === guardado) ?? inicial })
  return [valor, (nuevo: T) => { escribir(clave, nuevo); setValor(nuevo) }] as const
}
