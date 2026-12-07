import { useState } from 'react'
import { Preloader } from '../ui/Preloader'
import type { FormEvent } from 'react'
import { useServices } from '../../context/services'
import { errorMessage } from '../../domain/errors'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { useNotifier } from '../../hooks/useToasts'
import type { Sucursal } from '../../domain/estaciones'
import { Notice, TextField } from '../ui/fields'
import { confirmar } from '../../hooks/useConfirmacion'

/** Sucursales y siembra de la plantilla editable de estaciones. */
export function SucursalesPanel({ token }: { token: string }) {
  const crud = useEstacionesCrud<Sucursal>('sucursales', token)
  const { estaciones } = useServices()
  const notifier = useNotifier()
  const [nombre, setNombre] = useState('')
  async function crear(event: FormEvent) {
    event.preventDefault()
    if (await crud.save(null, { nombre })) setNombre('')
  }
  async function sembrar(sucursal: Sucursal) {
    try {
      const resumen = await estaciones.sembrarPlantilla(token, sucursal.id)
      notifier.show('ok', `Plantilla aplicada: ${resumen.estaciones} estaciones, ${resumen.estados} estados y ${resumen.transiciones} transiciones nuevas`)
    } catch (cause) { notifier.show('error', errorMessage(cause)) }
  }
  return <div className="panel-grid">
    <form className="card" onSubmit={crear}><h3>Nueva sucursal</h3>
      <TextField label="Nombre" value={nombre} maxLength={100} required onChange={event => setNombre(event.target.value)} />
      <div className="actions"><button className="primary" type="submit">Guardar</button></div></form>
    <div>
      {crud.error && <Notice kind="error">{crud.error}</Notice>}
      <table className="tabla"><thead><tr><th>Sucursal</th><th>Zona horaria</th><th /></tr></thead><tbody>
        {crud.rows.map(fila => <tr key={fila.id}><td>{fila.nombre}</td><td>{fila.zonaHoraria}</td>
          <td className="row-actions"><button className="secondary" onClick={() => void sembrar(fila)}>Sembrar plantilla de estaciones</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button></td></tr>)}
        {crud.loading && <tr><td colSpan={3}><Preloader /></td></tr>}
        {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={3} className="vacio">Crea la primera sucursal.</td></tr>}
      </tbody></table>
      <p className="ayuda">La plantilla crea 14 estaciones, 4 estados y sus transiciones solo si faltan; todo queda editable y se puede borrar o ampliar.</p>
    </div>
  </div>
}
