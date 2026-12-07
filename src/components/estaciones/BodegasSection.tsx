import { useState } from 'react'
import type { FormEvent } from 'react'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import type { Sucursal } from '../../domain/estaciones'
import type { Bodega, Proveedor } from '../../domain/inventario'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = (idSucursal = '') => ({ id: null as string | null, idSucursal, nombre: '', descripcion: '', proveedores: [] as string[], estado: true })
/** Bodegas con nombre de cada sucursal (cuarto frío, bodega seca…). Son los únicos lugares de almacenamiento: no hay ninguna implícita. */
export function BodegasSection({ token, sucursales }: { token: string; sucursales: Sucursal[] }) {
  const crud = useInventarioCrud<Bodega>('bodegas', token)
  const proveedores = useInventarioCrud<Proveedor>('proveedores', token).rows
  const [draft, setDraft] = useState(vacio)
  const paginacion = usePaginacion(crud.rows)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  const sucursal = draft.idSucursal || sucursales[0]?.id || ''
  async function enviar(event: FormEvent) {
    event.preventDefault()
    if (!sucursal) { crud.setError('Crea primero una sucursal.'); return }
    const { id, ...resto } = draft
    if (await crud.save(id, { ...resto, idSucursal: sucursal })) setDraft(vacio())
  }
  return <div className="panel-grid">
    <form className="card" onSubmit={enviar}>
      <h3>{draft.id ? 'Editar bodega' : 'Nueva bodega'}</h3>
      <SelectField label="Sucursal" value={sucursal} onChange={e => set({ idSucursal: e.target.value })} disabled={Boolean(draft.id)}>
        {sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
      <TextField label="Nombre" maxLength={100} required value={draft.nombre} onChange={e => set({ nombre: e.target.value })} />
      <TextField label="Descripción (opcional)" maxLength={300} value={draft.descripcion} onChange={e => set({ descripcion: e.target.value })} />
      <label className="field"><span>Proveedores que la surten (opcional)</span>
        <select multiple value={draft.proveedores} onChange={e => set({ proveedores: Array.from(e.target.selectedOptions, option => option.value) })}>
          {proveedores.filter(item => item.estado || draft.proveedores.includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
      <p className="ayuda">Las entradas a esta bodega solo pueden indicar estos proveedores; sin ninguno, la entrada se registra sin proveedor. Mantén Ctrl para elegir varios.</p>
      <CheckField label="Activa" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
      <div className="actions"><button className="primary" type="submit">Guardar</button>
        {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio())}>Cancelar</button>}</div>
    </form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Bodega</th><th>Sucursal</th><th>Descripción</th><th>Proveedores</th><th>Estado</th><th /></tr></thead><tbody>
        {paginacion.items.map(fila => <tr key={fila.id}><td>{fila.nombre}</td><td>{sucursales.find(item => item.id === fila.idSucursal)?.nombre ?? '—'}</td><td>{fila.descripcion || '—'}</td><td>{(fila.proveedores ?? []).map(id => proveedores.find(item => item.id === id)?.nombre ?? '—').join(', ') || 'Ninguno'}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
          <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, idSucursal: fila.idSucursal, nombre: fila.nombre, descripcion: fila.descripcion, proveedores: fila.proveedores ?? [], estado: fila.estado })}>Editar</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
        {crud.loading && <tr><td colSpan={6}><Preloader /></td></tr>}
        {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={6} className="vacio">Aún no hay bodegas. Crea al menos una para poder registrar entradas.</td></tr>}
      </tbody></table>
      <Paginador {...paginacion} />
    </div>
  </div>
}
