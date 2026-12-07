import { useState } from 'react'
import type { FormEvent } from 'react'
import { errorMessage } from '../domain/errors'
import { useNotifier } from './useToasts'

/** Envío de formulario con estado ocupado y mensaje de error. */
export function useAsyncSubmit(action: () => Promise<void>) {
  const notifier = useNotifier()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setError(''); setBusy(true)
    try { await action() } catch (cause) { const message = errorMessage(cause, 'No se pudo completar la solicitud.'); setError(message); notifier.show('error', message) } finally { setBusy(false) }
  }
  return { busy, error, submit }
}
