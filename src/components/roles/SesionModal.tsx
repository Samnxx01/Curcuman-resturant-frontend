import { useState } from 'react'
import type { FormEvent } from 'react'
import { useCrud } from '../../hooks/useCrud'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { duracionASegundos, duracionLegible, UNIDADES_DURACION } from '../../domain/sesion'
import type { UnidadDuracion } from '../../domain/sesion'
import { errorMessage } from '../../domain/errors'
import { Notice, SelectField, TextField } from '../ui/fields'

/** Parametriza cuánto dura la sesión (vigencia del JWT) en minutos, horas, días o meses. Vacío = la del servidor. Es un documento único en `parametrosseguridad`. */
export function SesionModal({ token, onClose }: { token: string; onClose: () => void }) {
  const crud = useCrud('parametrosseguridad', token)
  const actual = crud.rows[0]
  const [escrito, setEscrito] = useState<{ valor: string; unidad: UnidadDuracion } | null>(null)
  const guardado = duracionLegible(actual?.jwtTtlSegundos ?? null)
  const { valor, unidad } = escrito ?? guardado
  async function enviar(event: FormEvent) {
    event.preventDefault()
    let segundos: number | null
    try { segundos = duracionASegundos(valor, unidad) } catch (cause) { crud.setError(errorMessage(cause)); return }
    if (await crud.save(actual?.id ?? null, { jwtTtlSegundos: segundos })) setEscrito(null)
  }
  return <Modal title="Duración de la sesión (JWT)" onClose={onClose}>
    {crud.error && <Notice kind="error">{crud.error}</Notice>}
    {crud.loading ? <Preloader /> : <form className="card" onSubmit={enviar}>
      <TextField label="Vigencia" type="number" min={1} step="any" placeholder="Predeterminada del servidor" value={valor} onChange={e => setEscrito({ valor: e.target.value, unidad })} />
      <SelectField label="Unidad" value={unidad} onChange={e => setEscrito({ valor, unidad: e.target.value as UnidadDuracion })}>
        {UNIDADES_DURACION.map(item => <option key={item.id} value={item.id}>{item.etiqueta}</option>)}</SelectField>
      <p className="ayuda">Se aplica a los inicios de sesión nuevos; quien ya tiene sesión conserva la duración con la que entró. Entre 1 minuto y 365 días. El token va firmado (HS256) y además cifrado (A256GCM).</p>
      <div className="actions"><button className="primary" type="submit">Guardar</button></div>
    </form>}
  </Modal>
}
