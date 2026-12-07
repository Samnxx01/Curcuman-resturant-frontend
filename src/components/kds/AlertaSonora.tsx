import { useEffect, useRef, useState } from 'react'
import type { PantallaConfig } from '../../domain/estaciones'

type Sonido = Pick<PantallaConfig, 'sonidoActivo' | 'frecuenciaHz' | 'duracionMs' | 'volumen'>
/** Pitido con Web Audio. El navegador exige un gesto: el botón desbloquea el audio; también se puede silenciar. */
export function AlertaSonora({ sonido, disparos, onReconocer }: { sonido: Sonido; disparos: number; onReconocer: () => void }) {
  const contexto = useRef<AudioContext | null>(null)
  const sonados = useRef(0)
  const [listo, setListo] = useState(false)
  const [silenciado, setSilenciado] = useState(false)
  const activar = () => {
    contexto.current ??= new AudioContext()
    void contexto.current.resume().then(() => setListo(true))
  }
  useEffect(() => {
    if (disparos <= sonados.current) { sonados.current = disparos; return }
    sonados.current = disparos
    const audio = contexto.current
    if (!audio || !listo || silenciado || !sonido.sonidoActivo) return
    const oscilador = audio.createOscillator()
    const ganancia = audio.createGain()
    oscilador.frequency.value = sonido.frecuenciaHz
    ganancia.gain.value = sonido.volumen
    oscilador.connect(ganancia).connect(audio.destination)
    oscilador.start()
    oscilador.stop(audio.currentTime + sonido.duracionMs / 1000)
    onReconocer()
  }, [disparos, listo, silenciado, sonido, onReconocer])
  if (!sonido.sonidoActivo) return null
  return <div className="kds-sonido">
    {!listo ? <button type="button" className="secondary" onClick={activar}>Activar sonido</button>
      : <button type="button" className="secondary" aria-pressed={silenciado} onClick={() => setSilenciado(valor => !valor)}>{silenciado ? 'Sonido silenciado' : 'Silenciar'}</button>}
  </div>
}
