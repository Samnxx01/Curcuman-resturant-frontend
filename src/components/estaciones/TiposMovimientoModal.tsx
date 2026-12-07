import { useState } from 'react'
import type { FormEvent } from 'react'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { NATURALEZAS } from '../../domain/inventario'
import type { Naturaleza, TipoMovimiento } from '../../domain/inventario'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = () => ({ id: null as string | null, clave: '', etiqueta: '', naturaleza: 'entrada' as Naturaleza, estado: true })
/** CRUD del catálogo de tipos de movimiento: la naturaleza decide cómo afecta la existencia. */
export function TiposMovimientoModal({ token, onClose }: { token: string; onClose: () => void }) {
  const crud = useInventarioCrud<TipoMovimiento>('tiposmovimiento', token)
  const [draft, setDraft] = useState(vacio)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, ...resto } = draft
    if (await crud.save(id, { ...resto, clave: resto.clave.trim().toLowerCase() })) setDraft(vacio())
  }
  return <Modal title="Tipos de movimiento" onClose={onClose}>
    <div className="panel-grid">
      <form className="card" onSubmit={enviar}>
        <h3>{draft.id ? 'Editar tipo' : 'Nuevo tipo'}</h3>
        <TextField label="Nombre (Merma por vencimiento)" maxLength={60} required value={draft.etiqueta} onChange={e => set({ etiqueta: e.target.value })} />
        <TextField label="Clave (merma-vencimiento)" maxLength={40} required pattern="[A-Za-z0-9_\-]+" value={draft.clave} onChange={e => set({ clave: e.target.value })} />
        <SelectField label="Efecto en la existencia" value={draft.naturaleza} onChange={e => set({ naturaleza: e.target.value as Naturaleza })}>
          {Object.entries(NATURALEZAS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}</SelectField>
        <p className="ayuda">La clave queda guardada en cada movimiento: no se puede cambiar cuando el tipo ya se usó.</p>
        <CheckField label="Activo" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
        <div className="actions"><button className="primary" type="submit">Guardar</button>
          {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio())}>Cancelar</button>}</div>
      </form>
      <div>
        {crud.error && <Notice kind="error">{crud.error}</Notice>}
        <table className="tabla"><thead><tr><th>Tipo</th><th>Clave</th><th>Efecto</th><th>Uso</th><th>Estado</th><th /></tr></thead><tbody>
          {crud.rows.map(fila => <tr key={fila.id}><td>{fila.etiqueta}</td><td>{fila.clave}</td><td>{NATURALEZAS[fila.naturaleza]}</td><td>{fila.uso === 'consumo' ? 'Descuento automático' : fila.uso === 'produccion' ? 'Preparar mezclas' : 'Manual'}</td><td>{fila.estado ? 'Activo' : 'Inactivo'}</td>
            <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, clave: fila.clave, etiqueta: fila.etiqueta, naturaleza: fila.naturaleza, estado: fila.estado })}>Editar</button>
              {(fila.uso ?? 'manual') === 'manual' && <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.etiqueta}"?`)) void crud.remove(fila.id) }}>Eliminar</button>}</td></tr>)}
          {crud.loading && <tr><td colSpan={6}><Preloader /></td></tr>}
          {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={6} className="vacio">Aún no hay tipos.</td></tr>}
        </tbody></table>
      </div>
    </div>
  </Modal>
}
