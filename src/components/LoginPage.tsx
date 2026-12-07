import { useLoginForm } from '../hooks/useAuthForm'
import { CheckField, Notice, PasswordField, TextField } from './ui/fields'
import type { Session } from '../domain/models'

type Props = { go: (path: string) => void; onLogin: (session: Session) => void; initialEmail: string; registerPath: string }
export function LoginPage({ go, onLogin, initialEmail, registerPath }: Props) {
  const form = useLoginForm(onLogin, initialEmail)
  return <div className="auth-card">
    <span className="eyebrow">Bienvenido</span>
    <h1>Iniciar sesión</h1>
    {initialEmail && <Notice kind="success">Tu cuenta fue creada. Ya puedes iniciar sesión.</Notice>}
    <form onSubmit={form.submit} aria-busy={form.busy}><fieldset disabled={form.busy}>
      <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" maxLength={254} required
        value={form.values.email} onChange={e => form.set({ email: e.target.value })} />
      <PasswordField label="Contraseña" name="password" autoComplete="current-password" required
        visible={form.password.visible} onToggle={form.password.toggle} value={form.values.password} onChange={e => form.set({ password: e.target.value })} />
      <CheckField label="Recordar mi correo" name="remember" checked={form.remember.checked} onChange={e => form.remember.set(e.target.checked)} />
      {form.error && <Notice kind="error">{form.error}</Notice>}
      <button className="primary" type="submit">{form.busy ? 'Un momento…' : 'Iniciar sesión'}</button>
    </fieldset></form>
    <p className="switch-copy">¿Primera vez por aquí? <a href={registerPath} onClick={event => { event.preventDefault(); go(registerPath) }}>Crea tu cuenta</a></p>
  </div>
}
