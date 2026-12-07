import { useRegisterForm } from '../hooks/useAuthForm'
import { Notice, PasswordField, TextField } from './ui/fields'

type Props = { go: (path: string) => void; onRegistered: (email: string) => void; loginPath: string }
export function RegisterPage({ go, onRegistered, loginPath }: Props) {
  const form = useRegisterForm(onRegistered)
  return <div className="auth-card">
    <span className="eyebrow">Únete</span>
    <h1>Crear cuenta</h1>
    <form onSubmit={form.submit} aria-busy={form.busy}><fieldset disabled={form.busy}>
      <TextField label="Nombre completo" name="name" autoComplete="name" minLength={2} maxLength={100} required
        value={form.values.name} onChange={e => form.set({ name: e.target.value })} />
      <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" maxLength={254} required
        value={form.values.email} onChange={e => form.set({ email: e.target.value })} />
      <PasswordField label="Contraseña (mínimo 8 caracteres)" name="password" autoComplete="new-password" minLength={8} required
        visible={form.password.visible} onToggle={form.password.toggle} value={form.values.password} onChange={e => form.set({ password: e.target.value })} />
      <PasswordField label="Confirma tu contraseña" name="confirm" autoComplete="new-password" required
        visible={form.password.visible} onToggle={form.password.toggle} value={form.values.confirm} onChange={e => form.set({ confirm: e.target.value })} />
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <button className="primary" type="submit">{form.busy ? 'Un momento…' : 'Crear mi cuenta'}</button>
    </fieldset></form>
    <p className="switch-copy">¿Ya tienes cuenta? <a href={loginPath} onClick={event => { event.preventDefault(); go(loginPath) }}>Inicia sesión</a></p>
  </div>
}
