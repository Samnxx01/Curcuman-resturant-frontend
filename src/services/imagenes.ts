import { FormError } from '../domain/errors'

/** Debe coincidir con el tope del backend para el logo (caracteres de la data URL). */
const MAX_CARACTERES = 60000
const TIPOS = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_ARCHIVO = 5 * 1024 * 1024

/**
 * Reduce una imagen elegida por la persona a una data URL liviana (conserva transparencia).
 * Prueba lados cada vez menores hasta caber en el tope; no sube nada a servidores externos.
 */
export async function imagenComoDataUrl(archivo: File): Promise<string> {
  if (!TIPOS.includes(archivo.type)) throw new FormError('Usa una imagen PNG, JPG, WebP o GIF.')
  if (archivo.size > MAX_ARCHIVO) throw new FormError('La imagen pesa más de 5 MB.')
  let bitmap: ImageBitmap
  try { bitmap = await createImageBitmap(archivo) } catch { throw new FormError('No se pudo leer la imagen.') }
  try {
    for (const lado of [256, 192, 128, 96, 64]) {
      const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height))
      const lienzo = document.createElement('canvas')
      lienzo.width = Math.max(1, Math.round(bitmap.width * escala))
      lienzo.height = Math.max(1, Math.round(bitmap.height * escala))
      lienzo.getContext('2d')?.drawImage(bitmap, 0, 0, lienzo.width, lienzo.height)
      for (const [tipo, calidad] of [['image/webp', 0.85], ['image/png', undefined]] as const) {
        const url = lienzo.toDataURL(tipo, calidad)
        if (url.startsWith(`data:${tipo}`) && url.length <= MAX_CARACTERES) return url
      }
    }
  } finally { bitmap.close() }
  throw new FormError('La imagen es demasiado compleja. Usa una más simple o pega su URL.')
}
