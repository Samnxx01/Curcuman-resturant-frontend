import { useState } from 'react'
import type { FormEvent } from 'react'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import type { Proveedor } from '../../domain/inventario'
import { CheckField, Notice, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

const vacio = () => ({ id: null as string | null, nombre: '', nit: '', contacto: '', telefono: '', correo: '', direccion: '', estado: true })
/** Proveedores de insumos: a quién se le compra. Las entradas de mercancía pueden indicarlo. */
export function ProveedoresSection({ token }: { token: string }) {
  const crud = useInventarioCrud<Proveedor>('proveedores', token)
  const [draft, setDraft] = useState(vacio)
  const paginacion = usePaginacion(crud.rows)
  const set = (patch: Partial<typeof draft>) => setDraft(current => ({ ...current, ...patch }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, ...resto } = draft
    if (await crud.save(id, resto)) setDraft(vacio())
  }
  return <div className="panel-grid">
    <form className="card" onSubmit={enviar}>
      <h3>{draft.id ? 'Editar proveedor' : 'Nuevo proveedor'}</h3>
      <TextField label="Nombre" maxLength={150} required value={draft.nombre} onChange={e => set({ nombre: e.target.value })} />
      <TextField label="NIT (opcional)" maxLength={30} value={draft.nit} onChange={e => set({ nit: e.target.value })} />
      <TextField label="Contacto (opcional)" maxLength={100} value={draft.contacto} onChange={e => set({ contacto: e.target.value })} />
      <TextField label="Teléfono (opcional)" maxLength={30} value={draft.telefono} onChange={e => set({ telefono: e.target.value })} />
      <TextField label="Correo (opcional)" type="email" maxLength={150} value={draft.correo} onChange={e => set({ correo: e.target.value })} />
      <TextField label="Dirección (opcional)" maxLength={200} value={draft.direccion} onChange={e => set({ direccion: e.target.value })} />
      <CheckField label="Activo" checked={draft.estado} onChange={e => set({ estado: e.target.checked })} />
      <div className="actions"><button className="primary" type="submit">Guardar</button>
        {draft.id && <button type="button" className="secondary" onClick={() => setDraft(vacio())}>Cancelar</button>}</div>
    </form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Proveedor</th><th>NIT</th><th>Contacto</th><th>Teléfono</th><th>Estado</th><th /></tr></thead><tbody>
        {paginacion.items.map(fila => <tr key={fila.id}><td>{fila.nombre}</td><td>{fila.nit || '—'}</td><td>{fila.contacto || '—'}</td><td>{fila.telefono || '—'}</td><td>{fila.estado ? 'Activo' : 'Inactivo'}</td>
          <td className="row-actions"><button className="secondary" onClick={() => setDraft({ id: fila.id, nombre: fila.nombre, nit: fila.nit, contacto: fila.contacto, telefono: fila.telefono, correo: fila.correo, direccion: fila.direccion, estado: fila.estado })}>Editar</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
        {crud.loading && <tr><td colSpan={6}><Preloader /></td></tr>}
        {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={6} className="vacio">Aún no hay proveedores. Crea el primero para indicarlo en las entradas de mercancía.</td></tr>}
      </tbody></table>
      <Paginador {...paginacion} />
    </div>
  </div>
}
