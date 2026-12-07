import { useState } from 'react'
import { Preloader } from '../ui/Preloader'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import { useCatalogosEstaciones } from '../../hooks/useCatalogosEstaciones'
import { usePaginacion } from '../../hooks/usePaginacion'
import type { Estacion, EstadoFlujo, ReglaEstacion, Sucursal } from '../../domain/estaciones'
import { Notice } from '../ui/fields'
import { Paginador } from '../ui/Paginador'
import { EstacionForm } from './EstacionForm'
import { aBorrador, estacionVacia } from '../../domain/estacionForm'
import type { BorradorEstacion } from '../../domain/estacionForm'
import { confirmar } from '../../hooks/useConfirmacion'

/** Listado de estaciones (CRUD parametrizable) con su formulario completo. */
export function EstacionesPanel({ token }: { token: string }) {
  const estaciones = useEstacionesCrud<Estacion>('estaciones', token)
  const sucursales = useEstacionesCrud<Sucursal>('sucursales', token)
  const estados = useEstacionesCrud<EstadoFlujo>('estadosflujo', token)
  const reglas = useEstacionesCrud<ReglaEstacion>('reglasestacion', token)
  const catalogos = useCatalogosEstaciones(token)
  const [editando, setEditando] = useState<BorradorEstacion | null>(null)
  const paginacion = usePaginacion(estaciones.rows)
  const nombreSucursal = (id: string) => sucursales.rows.find(item => item.id === id)?.nombre ?? '—'
  if (editando) return <EstacionForm token={token} reglas={reglas.rows} key={editando.id ?? 'nueva'} inicial={editando} sucursales={sucursales.rows} estados={estados.rows} estaciones={estaciones.rows}
    catalogos={catalogos} onGuardar={estaciones.save} onCancelar={() => setEditando(null)} />
  return <div>
    {estaciones.error && <Notice kind="error">{estaciones.error}</Notice>}
    <div className="actions"><button className="primary" onClick={() => setEditando(estacionVacia(sucursales.rows[0]?.id ?? ''))}>Nueva estación</button></div>
    <table className="tabla"><thead><tr><th>Orden</th><th>Estación</th><th>Sucursal</th><th>Recibe</th><th>Estado</th><th /></tr></thead><tbody>
      {paginacion.items.map(fila => <tr key={fila.id}><td>{fila.orden}</td><td>{fila.nombre}{fila.esDespacho && <small> (despacho)</small>}</td><td>{nombreSucursal(fila.idSucursal)}</td>
        <td>{fila.alcanceItems === 'pedidoCompleto' ? 'Todo el pedido' : `${fila.categorias.length} cat. / ${fila.productos.length} prod.`}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
        <td className="row-actions"><button className="secondary" onClick={() => setEditando(aBorrador(fila))}>Editar</button>
          <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar "${fila.nombre}"?`)) void estaciones.remove(fila.id) }}>Eliminar</button></td></tr>)}
      {estaciones.loading && <tr><td colSpan={6}><Preloader /></td></tr>}
        {!estaciones.loading && estaciones.rows.length === 0 && <tr><td colSpan={6} className="vacio">Aún no hay estaciones. Crea una sucursal y siembra la plantilla, o añade la primera.</td></tr>}
    </tbody></table>
    <Paginador {...paginacion} />
  </div>
}
