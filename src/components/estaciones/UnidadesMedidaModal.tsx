import { useState } from 'react'
import type { FormEvent } from 'react'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { equivalencia } from '../../domain/inventario'
import type { UnidadMedida } from '../../domain/inventario'
import { Modal } from '../ui/Modal'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacia = () => ({ id: null as string | null, nombre: '', abreviatura: '', idBase: '', factor: 1, estado: true })
/** CRUD del catálogo de unidades de medida de los insumos. */
export function UnidadesMedidaModal({ token, onClose }: { token: string; onClose: () => void }) {
  const crud = useInventarioCrud<UnidadMedida>('unidadesmedida', token)
  const [draft, setDraft] = useState(vacia)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, ...resto } = draft
    const cuerpo = { ...resto, idBase: resto.idBase || (id ? null : undefined), factor: resto.idBase ? resto.factor : 1 }
    if (resto.idBase && !(resto.factor > 0)) { crud.setError('El factor debe ser mayor que cero.'); return }
    if (await crud.save(id, cuerpo)) setDraft(vacia())
  }
  return <Modal title="Unidades de medida" onClose={onClose}>
    <div className="panel-grid">
      <form className="card" onSubmit={enviar}>
        <h3>{draft.id ? 'Editar unidad' : 'Nueva unidad'}</h3>
        <TextField label="Nombre (Kilogramo)" maxLength={60} required value={draft.nombre} onChange={e => set({ nombre: e.target.value })} />
        <TextField label="Abreviatura (kg)" maxLength={20} required value={draft.abreviatura} onChange={e => set({ abreviatura: e.target.value })} />
        <SelectField label="Equivale a (unidad base)" value={draft.idBase} onChange={e => set({ idBase: e.target.value, factor: e.target.value ? draft.factor : 1 })}>
          <option value="">Ninguna: es una unidad base</option>
          {crud.rows.filter(item => !item.idBase && item.id !== draft.id && item.estado).map(item => <option key={item.id} value={item.id}>{item.nombre} ({item.abreviatura})</option>)}</SelectField>
        {draft.idBase && <TextField label={`Peso / equivalencia: 1 ${draft.abreviatura || 'unidad'} = ? ${crud.rows.find(item => item.id === draft.idBase)?.abreviatura ?? ''}`} type="number" min={0} step="any" required value={draft.factor} onChange={e => set({ factor: Number(e.target.value) })} />}
        <p className="ayuda">Así el sistema convierte solo: por ejemplo, la receta en gramos y el insumo en kilos (kg = 1000 g).</p>
        <CheckField label="Activa" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
        <div className="actions"><button className="primary" type="submit">Guardar</button>
          {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacia())}>Cancelar</button>}</div>
      </form>
      <div>
        {crud.error && <Notice kind="error">{crud.error}</Notice>}
        <table className="tabla"><thead><tr><th>Unidad</th><th>Abrev.</th><th>Equivalencia</th><th>Estado</th><th /></tr></thead><tbody>
          {crud.rows.map(fila => <tr key={fila.id}><td>{fila.nombre}</td><td>{fila.abreviatura}</td><td>{equivalencia(fila, crud.rows) || 'Base'}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
            <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, nombre: fila.nombre, abreviatura: fila.abreviatura, idBase: fila.idBase ?? '', factor: fila.factor, estado: fila.estado })}>Editar</button>
              <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
          {crud.loading && <tr><td colSpan={5}><Preloader /></td></tr>}
          {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={5} className="vacio">Aún no hay unidades.</td></tr>}
        </tbody></table>
      </div>
    </div>
  </Modal>
}
