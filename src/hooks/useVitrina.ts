import { useEffect, useState } from 'react'
import { useServices } from '../context/services'
import { errorMessage } from '../domain/errors'
import type { CategoriaCarta, MenuDia, Modalidad } from '../domain/models'

export function useVitrina() {
  const { vitrina, realtime } = useServices()
  const [carta, setCarta] = useState<CategoriaCarta[]>([])
  const [modalidades, setModalidades] = useState<Modalidad[]>([])
  const [menu, setMenu] = useState<MenuDia | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const [categorias, dia, formas] = await Promise.all([vitrina.carta(controller.signal), vitrina.menuDelDia(controller.signal), vitrina.modalidades(controller.signal)])
        if (!controller.signal.aborted) { setCarta(categorias); setMenu(dia); setModalidades(formas); setError(''); setLoading(false) }
      } catch (cause) { if (!controller.signal.aborted) { setError(errorMessage(cause, 'No se pudo cargar la carta.')); setLoading(false) } }
    }
    void load()
    return () => controller.abort()
  }, [vitrina, revision])
  // La carta se actualiza sola cuando el personal la modifica.
  useEffect(() => realtime.onCartaChanged(() => setRevision(value => value + 1)), [realtime])
  return { carta, menu, modalidades, loading, error, empty: !menu && carta.length === 0 }
}
