import { useEffect, useRef } from 'react'

/** Enlaza un <dialog> nativo: se abre modal al montarse y avisa al cerrarse (Escape incluido). */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [onClose])
  return ref
}
