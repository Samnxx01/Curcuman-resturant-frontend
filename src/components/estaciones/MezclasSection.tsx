import { useState } from 'react'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { usePaginacion } from '../../hooks/usePaginacion'
import { confirmar } from '../../hooks/useConfirmacion'
import type { Sucursal } from '../../domain/estaciones'
import { formatoCantidad, textoCantidad } from '../../domain/inventario'
import type { Bodega, Existencia, Receta, UnidadMedida } from '../../domain/inventario'
import { useInsumos } from '../../hooks/useInsumos'
import { costoDeMezcla, filasMezcla } from '../../domain/mezcla'
import { cop } from '../../domain/format'
import { Preloader } from '../ui/Preloader'
import { Paginador } from '../ui/Paginador'
import { Notice } from '../ui/fields'
import { MezclaModal } from './MezclaModal'
import { PrepararMezclaModal } from './PrepararMezclaModal'
import { BotonAyudaMezclas } from './BotonAyudaMezclas'
import { DetalleMezclaModal } from './DetalleMezclaModal'

/** Mezclas de recetas: preparaciones con colección propia que las recetas asocian por porciones. */
export function MezclasSection({ token, sucursales }: { token: string; sucursales: Sucursal[] }) {
  const catalogo = useInsumos(token)
  const crud = catalogo.mezclas
  const insumos = catalogo.rows
  const recetas = useInventarioCrud<Receta>('recetas', token).rows
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const existencias = useInventarioCrud<Existencia>('existencias', token).rows
  const bodegas = useInventarioCrud<Bodega>('bodegas', token).rows
  // 'nueva' abre el modal vacío; un id lo abre para editar.
  const [editando, setEditando] = useState('')
  const [preparando, setPreparando] = useState('')
  const [viendo, setViendo] = useState('')
  const paginacion = usePaginacion(crud.rows)
  // Preparar y ver detalle trabajan con el insumo de la mezcla, que es donde están sus existencias.
  const insumoDe = (id: string) => insumos.find(item => item.id === crud.rows.find(fila => fila.id === id)?.idInsumo)
  const enPreparacion = insumoDe(preparando)
  const enDetalle = insumoDe(viendo)
  const usadaEn = (id: string) => recetas.filter(receta => receta.mezclas?.some(item => item.idMezcla === id)).map(receta => receta.nombre)
  const abrir = (id: string) => { crud.setError(''); setEditando(id) }

  return <section>
    <h3>Mezclas</h3>
    <p className="ayuda">Una mezcla es una preparación hecha de insumos (una ensalada base, un aderezo). Se asocia a las recetas por porciones; al prepararla salen sus insumos y entra la mezcla con su costo.</p>
    <div className="actions"><button type="button" className="primary" onClick={() => abrir('nueva')}>Nueva mezcla</button><BotonAyudaMezclas /></div>
    {editando && <MezclaModal mezcla={crud.rows.find(item => item.id === editando) ?? null} insumos={insumos} unidades={unidades} existencias={existencias}
      error={crud.error} onError={crud.setError} onSave={crud.save} onClose={() => setEditando('')} />}
    {enPreparacion && <PrepararMezclaModal token={token} mezcla={enPreparacion} insumos={insumos} unidades={unidades} existencias={existencias} bodegas={bodegas} sucursales={sucursales} onClose={() => setPreparando('')} />}
    {enDetalle && <DetalleMezclaModal token={token} mezcla={enDetalle} insumos={insumos} unidades={unidades} existencias={existencias} bodegas={bodegas} onClose={() => setViendo('')} />}
    {!editando && crud.error && <Notice kind="error">{crud.error}</Notice>}
    <table className="tabla"><thead><tr><th>Mezcla</th><th>Insumos de una tanda</th><th>Rinde</th><th>Costo por tanda</th><th>En stock</th><th>Estado</th><th /></tr></thead><tbody>
      {paginacion.items.map(fila => {
        const filas = filasMezcla(fila.componentes, insumos, unidades, existencias)
        const costo = costoDeMezcla(filas)
        const stock = existencias.filter(row => row.idInsumo === fila.idInsumo).reduce((suma, row) => suma + row.cantidad, 0)
        const medida = (cantidad: number) => textoCantidad(cantidad, insumoDe(fila.id), unidades)
        return <tr key={fila.id}><td>{fila.nombre}<div className="ayuda">{usadaEn(fila.id).length ? `En: ${usadaEn(fila.id).join(', ')}` : 'Sin receta'}</div></td>
          <td>{filas.map(item => `${item.nombre} ${item.cantidadTexto}`).join(', ')}</td>
          <td>{medida(fila.rendimiento)} · {formatoCantidad(fila.porciones)} de {medida(fila.rendimiento / fila.porciones)}</td>
          <td>{cop(costo.total)}{costo.sinCosto.length > 0 && <span className="peligro"> (incompleto)</span>}</td>
          <td>{medida(stock)}</td><td>{fila.estado ? 'Activa' : 'Inactiva'}</td>
          <td className="row-actions envuelve"><button className="primary" disabled={!fila.estado} onClick={() => setPreparando(fila.id)}>Preparar</button>
            <button className="secondary" onClick={() => abrir(fila.id)}>Editar</button>
            <button className="danger" onClick={async () => { if (await confirmar(`¿Eliminar la mezcla "${fila.nombre}"?`)) void crud.remove(fila.id) }}>Eliminar</button>
            <button className="secondary" onClick={() => setViendo(fila.id)}>Ver detalle</button></td></tr> })}
      {crud.loading && <tr><td colSpan={7}><Preloader /></td></tr>}
      {!crud.loading && crud.rows.length === 0 && <tr><td colSpan={7} className="vacio">Aún no hay mezclas.</td></tr>}
    </tbody></table>
    <Paginador {...paginacion} />
  </section>
}
