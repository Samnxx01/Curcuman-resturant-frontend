import { useState } from 'react'
import type { FormEvent } from 'react'
import { useCrud } from '../../hooks/useCrud'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { Notice, TextField } from '../ui/fields'

/** Parametriza el tope de acciones que admite un rol. Vacío = sin tope. Es un documento único en `parametrosseguridad`. */
export function LimitesRolesModal({ token, onClose }: { token: string; onClose: () => void }) {
  const crud = useCrud('parametrosseguridad', token)
  const actual = crud.rows[0]
  const [escrito, setEscrito] = useState<string | null>(null)
  const valor = escrito ?? (actual?.maxAccionesPorRol != null ? String(actual.maxAccionesPorRol) : '')
  async function guardar(event: FormEvent) {
    event.preventDefault()
    const numero = valor.trim() === '' ? null : Number(valor)
    if (numero !== null && (!Number.isInteger(numero) || numero < 1 || numero > 100000)) { crud.setError('El tope debe ser un entero entre 1 y 100000, o vacío para no limitar.'); return }
    if (await crud.save(actual?.id ?? null, { maxAccionesPorRol: numero })) setEscrito(null)
  }
  return <Modal title="Límite de acciones por rol" onClose={onClose}>
    {crud.error && <Notice kind="error">{crud.error}</Notice>}
    {crud.loading ? <Preloader /> : <form className="card" onSubmit={guardar}>
      <TextField label="Máximo de acciones por rol" type="number" min={1} max={100000} placeholder="Sin tope" value={valor} onChange={e => setEscrito(e.target.value)} />
      <p className="ayuda">Al guardar un rol con más acciones que este número, el servidor lo rechaza. Déjalo vacío para no limitar. No modifica los roles que ya existen hasta que se vuelvan a guardar.</p>
      <div className="actions"><button className="primary" type="submit">Guardar</button></div>
    </form>}
  </Modal>
}
