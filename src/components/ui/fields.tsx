import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

/** Un campo numérico conserva lo escrito: sin esto el navegador lo cambia con la rueda del mouse o las flechas ↑ ↓. */
const numeroFijo: InputHTMLAttributes<HTMLInputElement> = {
  onWheel: event => event.currentTarget.blur(),
  onKeyDown: event => { if (event.key === 'ArrowUp' || event.key === 'ArrowDown') event.preventDefault() },
}
export const TextField = ({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) =>
  <label>{label}<input {...(input.type === 'number' ? numeroFijo : {})} {...input} /></label>
export const TextArea = ({ label, ...input }: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) =>
  <label>{label}<textarea {...input} /></label>
export const SelectField = ({ label, children, ...input }: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) =>
  <label>{label}<select {...input}>{children}</select></label>
export const CheckField = ({ label, ...input }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) =>
  <label className="check"><input type="checkbox" {...input} /> {label}</label>
export const Notice = ({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) =>
  <p className={`notice ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>
export const PasswordField = ({ label, visible, onToggle, ...input }: { label: string; visible: boolean; onToggle: () => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) =>
  <label>{label}<div className="password-field"><input {...input} type={visible ? 'text' : 'password'} />
    <button className="reveal" type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={onToggle}>{visible ? 'Ocultar' : 'Ver'}</button></div></label>
export function SelectWithAction({ label, action, children, ...input }: { label: string; action: ReactNode; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return <div className="field">
    <div className="label-row"><label htmlFor={id}>{label}</label>{action}</div>
    <select id={id} {...input}>{children}</select>
  </div>
}
