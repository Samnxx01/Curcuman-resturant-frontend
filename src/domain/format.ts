/** Los precios son enteros en centavos; se muestran en pesos (2500000 → $ 25.000, con decimales solo si los hay). */
export const cop = (centavos: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(centavos / 100)
export const fechaLarga = (fecha: string) => new Date(`${fecha}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
export { hoyEnZona as hoyEnBogota } from './zonas'
export const primerNombre = (name: string) => name.split(' ')[0]
