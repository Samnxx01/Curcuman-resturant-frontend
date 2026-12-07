import { useState } from 'react'
import { useServices } from '../context/services'
import { requirePasswordSize, requireSame } from '../domain/validation'
import { useAsyncSubmit } from './useAsyncSubmit'
import type { Session } from '../domain/models'

function usePasswordVisibility() {
  const [visible, setVisible] = useState(false)
  return { visible, toggle: () => setVisible(value => !value) }
}
export function useLoginForm(onLogin: (session: Session) => void, initialEmail = '') {
  const { auth, rememberedEmail } = useServices()
  const [saved] = useState(rememberedEmail.read)
  const [remember, setRemember] = useState(Boolean(saved))
  const [values, setValues] = useState({ email: initialEmail || saved, password: '' })
  const password = usePasswordVisibility()
  const submit = useAsyncSubmit(async () => {
    requirePasswordSize(values.password)
    const session = await auth.login(values.email.trim(), values.password)
    rememberedEmail.write(remember ? values.email.trim() : null)
    onLogin(session)
    setValues(current => ({ ...current, password: '' }))
  })
  return { remember: { checked: remember, set: setRemember }, values, set: (patch: Partial<typeof values>) => setValues(current => ({ ...current, ...patch })), password, ...submit }
}
export function useRegisterForm(onRegistered: (email: string) => void) {
  const { auth } = useServices()
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const password = usePasswordVisibility()
  const submit = useAsyncSubmit(async () => {
    requirePasswordSize(values.password)
    requireSame(values.password, values.confirm)
    await auth.register(values.name.trim(), values.email.trim(), values.password)
    onRegistered(values.email.trim())
    setValues(current => ({ ...current, password: '', confirm: '' }))
  })
  return { values, set: (patch: Partial<typeof values>) => setValues(current => ({ ...current, ...patch })), password, ...submit }
}
