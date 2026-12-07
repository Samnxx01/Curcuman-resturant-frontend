import { useState } from 'react'

/** Muestra la imagen de un enlace tal como se verá en la carta, o avisa si el enlace no abre una imagen. Se monta con `key={url}`. */
export function VistaImagenUrl({ url }: { url: string }) {
  const [fallo, setFallo] = useState(false)
  return fallo
    ? <p className="ayuda peligro">Este enlace no abre una imagen, así que no se verá en la carta. Usa el enlace directo de la foto (clic derecho sobre ella → «Copiar dirección de imagen») o súbela desde tu equipo.</p>
    : <img className="plato-img" src={url} alt="Vista previa" onError={() => setFallo(true)} />
}
