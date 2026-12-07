import { useState } from 'react'
import type { FormEvent } from 'react'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import { useInsumos } from '../../hooks/useInsumos'
import { equivalencia, unidadDe } from '../../domain/inventario'
import type { UnidadMedida } from '../../domain/inventario'
import { usePersistedToggle } from '../../hooks/useToggle'
import { UnidadesMedidaModal } from './UnidadesMedidaModal'
import { CheckField, Notice, SelectWithAction, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = () => ({ id: null as string | null, nombre: '', idUnidad: '', stockMinimo: 0, estado: true })
/** Catálogo de insumos (ingredientes): nombre, unidad de medida y stock mínimo para avisar. */
export function InsumosSection({ token }: { token: string }) {
  const crud = useInsumos(token)
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const gestionUnidades = usePersistedToggle('modal:unidadesmedida')
  const [draft, setDraft] = useState(vacio)
  const paginacion = usePaginacion(crud.rows)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, ...resto } = draft
    if (!resto.idUnidad) { crud.setError('Elige la unidad de medida.'); return }
    if (await crud.save(id, resto)) setDraft(vacio())
  }
  return <div className="panel-grid">
    {gestionUnidades.on && <UnidadesMedidaModal token={token} onClose={gestionUnidades.close} />}
    <form className="card" onSubmit={enviar}>
      <h3>{draft.id ? 'Editar insumo' : 'Nuevo insumo'}</h3>
      <TextField label="Nombre" maxLength={100} required value={draft.nombre} onChange={e => set({ nombre: e.target.value })} />
      <SelectWithAction label="Unidad de medida" value={draft.idUnidad} onChange={e => set({ idUnidad: e.target.value })}
        action={<button type="button" className="mas" aria-label="Gestionar unidades de medida" title="Gestionar unidades de medida" onClick={gestionUnidades.open}>+</button>}>
        <option value="">Selecciona…</option>{unidades.filter(item => item.estado || item.id === draft.idUnidad).map(item => <option key={item.id} value={item.id}>{item.nombre} ({item.abreviatura})</option>)}</SelectWithAction>
      {equivalencia(unidades.find(item => item.id === draft.idUnidad), unidades) && <p className="ayuda">{equivalencia(unidades.find(item => item.id === draft.idUnidad), unidades)}</p>}
      <TextField label="Stock mínimo (0 = sin aviso)" type="number" min={0} step="any" value={draft.stockMinimo} onChange={e => set({ stockMinimo: Number(e.target.value) })} />
      <CheckField label="Activo" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
      <div className="actions"><button className="primary" type="submit">Guardar</button>
        {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio())}>Cancelar</button>}</div>
    </form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Insumo</th><th>Unidad</th><th>Mínimo</th><th>Peso / equivalencia</th><th>Estado</th><th /></tr></thead><tbody>
        {paginacion.items.map(fila => <tr key={fila.id}><td>{fila.nombre}{fila.mezcla && <span className="ayuda"> (mezcla)</span>}</td><td>{unidadDe(fila, unidades)}</td><td>{fila.stockMinimo || '—'}</td><td>{equivalencia(unidades.find(item => item.id === fila.idUnidad), unidades) || 'Unidad base'}</td><td>{fila.estado ? 'Activo' : 'Inactivo'}</td>
          <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, nombre: fila.nombre, idUnidad: fila.idUnidad ?? unidades.find(item => item.abreviatura === fila.unidad)?.id ?? '', stockMinimo: fila.stockMinimo, estado: fila.estado })}>Editar</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
        {crud.loading && <tr><td colSpan={6}><Preloader /></td></tr>}
        {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={6} className="vacio">Aún no hay insumos. Crea el primero (por ejemplo, Tomate en kg).</td></tr>}
      </tbody></table>
      <Paginador {...paginacion} />
    </div>
  </div>
}
