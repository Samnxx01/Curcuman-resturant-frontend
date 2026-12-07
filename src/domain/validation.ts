import { FormError } from './errors'

export function requireInt(value: string, label: string, min = 0): number {
  const number = Number(value)
  if (value.trim() === '' || !Number.isInteger(number) || number < min) throw new FormError(`${label} debe ser un entero de ${min} o más.`)
  return number
}
export function requirePasswordSize(password: string) {
  if (new TextEncoder().encode(password).length > 72) throw new FormError('La contraseña admite un máximo de 72 bytes.')
}
export function requireSame(password: string, confirm: string) {
  if (password !== confirm) throw new FormError('Las contraseñas no coinciden.')
}
