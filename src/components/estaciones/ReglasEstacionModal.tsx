import { useState } from 'react'
import type { FormEvent } from 'react'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { EFECTOS_REGLA } from '../../domain/estaciones'
import type { EfectoRegla, ReglaEstacion } from '../../domain/estaciones'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacia = () => ({ id: null as string | null, clave: '', etiqueta: '', descripcion: '', efecto: 'obligatoria' as EfectoRegla, porDefecto: false, estado: true })
const claveDe = (texto: string) => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^[^a-z]+|_+$/g, '').slice(0, 50)

/** CRUD del catálogo de reglas de estación. El efecto es lo único que interpreta el motor; el resto son datos de la empresa. */
export function ReglasEstacionModal({ token, onClose }: { token: string; onClose: () => void }) {
  const crud = useEstacionesCrud<ReglaEstacion>('reglasestacion', token)
  const [draft, setDraft] = useState(vacia)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, ...resto } = draft
    const clave = id ? resto.clave : claveDe(resto.clave || resto.etiqueta)
    if (!clave) { crud.setError('Escribe una etiqueta o una clave válida.'); return }
    if (await crud.save(id, { ...resto, clave })) setDraft(vacia())
  }
  return <Modal title="Reglas de estación" onClose={onClose}>
    <div className="panel-grid">
      <form className="card" onSubmit={enviar}>
        <h3>{draft.id ? 'Editar regla' : 'Nueva regla'}</h3>
        <TextField label="Etiqueta" maxLength={100} value={draft.etiqueta} required onChange={e => set({ etiqueta: e.target.value })} />
        <TextField label="Clave (se genera sola si la dejas vacía)" maxLength={50} value={draft.clave} disabled={Boolean(draft.id)} onChange={e => set({ clave: e.target.value })} />
        <TextField label="Descripción" maxLength={300} value={draft.descripcion} onChange={e => set({ descripcion: e.target.value })} />
        <SelectField label="Efecto en el motor" value={draft.efecto} onChange={e => set({ efecto: e.target.value as EfectoRegla })}>
          {(Object.keys(EFECTOS_REGLA) as EfectoRegla[]).map(clave => <option key={clave} value={clave}>{EFECTOS_REGLA[clave]}</option>)}</SelectField>
        {draft.efecto === 'confirmaRecepcion' && <p className="ayuda">Asigna esta regla solo a Recepción, con alcance «Pedido completo». La recepción se confirma cuando una persona lleva su orden a un estado final válido. Hasta entonces, cocina y las demás estaciones no pueden avanzar. No la marques por defecto en todas las estaciones.</p>}
        <CheckField label="Marcada por defecto en estaciones nuevas" checked={draft.porDefecto} onChange={e => set({ porDefecto: e.target.checked })} />
        <CheckField label="Activa" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
        <div className="actions"><button className="primary" type="submit">Guardar</button>
          {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacia())}>Cancelar</button>}</div>
      </form>
      <div>
        {crud.error && <Notice kind="error">{crud.error}</Notice>}
        <table className="tabla"><thead><tr><th>Regla</th><th>Efecto</th><th>Estado</th><th /></tr></thead><tbody>
          {crud.rows.map(fila => <tr key={fila.id}><td>{fila.etiqueta}{fila.porDefecto && <small> (por defecto)</small>}<br /><small>{fila.clave}</small></td><td>{EFECTOS_REGLA[fila.efecto]}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
            <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, clave: fila.clave, etiqueta: fila.etiqueta, descripcion: fila.descripcion, efecto: fila.efecto, porDefecto: fila.porDefecto, estado: fila.estado })}>Editar</button>
              <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.etiqueta}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
          {crud.loading && <tr><td colSpan={4}><Preloader /></td></tr>}
          {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={4} className="vacio">Aún no hay reglas.</td></tr>}
        </tbody></table>
      </div>
    </div>
  </Modal>
}
