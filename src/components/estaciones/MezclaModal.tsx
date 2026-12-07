import { useState } from 'react'
import type { FormEvent } from 'react'
import { ingredientesInvalidos, limpiarIngredientes, textoCantidad } from '../../domain/inventario'
import type { Existencia, IngredienteReceta, Insumo, Mezcla, UnidadMedida } from '../../domain/inventario'
import { composicion, costoDeMezcla, dividirEnPorciones, filasMezcla, multiplicarPorPorciones, sumaDeInsumos } from '../../domain/mezcla'
import { cop } from '../../domain/format'
import { Modal } from '../ui/Modal'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'
import { IngredientesEditor } from './IngredientesEditor'
import { BotonAyudaMezclas } from './BotonAyudaMezclas'
import { SimuladorMezcla } from './SimuladorMezcla'

type Props = {
  mezcla: Mezcla | null; insumos: Insumo[]; unidades: UnidadMedida[]; existencias: Existencia[]; error: string
  onError: (message: string) => void; onSave: (id: string | null, body: unknown) => Promise<boolean>; onClose: () => void
}
/**
 * Arma una mezcla escribiendo lo que lleva UNA porción y cuántas porciones se van a preparar; las cantidades totales
 * (lo que se guarda como tanda) se calculan solas. Guardar no mueve inventario.
 */
export function MezclaModal({ mezcla, insumos, unidades, existencias, error, onError, onSave, onClose }: Props) {
  const [nombre, setNombre] = useState(mezcla?.nombre ?? '')
  const [idUnidad, setIdUnidad] = useState(mezcla?.idUnidad ?? '')
  const [items, setItems] = useState<IngredienteReceta[]>(() => mezcla ? dividirEnPorciones(mezcla.componentes, mezcla.porciones) : [])
  const [porciones, setPorciones] = useState(mezcla ? String(mezcla.porciones) : '')
  // Peso de la porción ya lista: vacío = la suma de sus ingredientes; solo se precarga si la mezcla guardada difiere (merma).
  const [peso, setPeso] = useState(() => {
    if (!mezcla) return ''
    const guardado = mezcla.rendimiento / (mezcla.porciones || 1)
    const suma = sumaDeInsumos(dividirEnPorciones(mezcla.componentes, mezcla.porciones), mezcla.idUnidad, insumos, unidades).total
    return Math.abs(guardado - suma) < 0.001 ? '' : String(Math.round(guardado * 1e6) / 1e6)
  })
  const [estado, setEstado] = useState(mezcla?.estado ?? true)

  const unidad = unidades.find(item => item.id === idUnidad)?.abreviatura ?? ''
  const comoInsumo = { idUnidad, unidad } as Insumo
  const filas = filasMezcla(items, insumos, unidades, existencias)
  const costo = costoDeMezcla(filas)
  const suma = sumaDeInsumos(items, idUnidad, insumos, unidades)
  const pesoPorcion = peso.trim() === '' ? suma.total : Number(peso)
  const cuantas = Number(porciones) > 0 ? Number(porciones) : 0
  // Sin número de porciones todavía, la simulación muestra lo de una.
  const veces = cuantas || 1
  const totales = filasMezcla(multiplicarPorPorciones(items, veces), insumos, unidades, existencias)

  async function guardar(event: FormEvent) {
    event.preventDefault()
    const problema = ingredientesInvalidos(items, true)
    if (problema) { onError(problema); return }
    if (!idUnidad) { onError('Elige en qué unidad se mide la mezcla.'); return }
    if (!cuantas) { onError('Escribe cuántas porciones vas a preparar.'); return }
    if (!(pesoPorcion > 0)) { onError('Escribe cuánto pesa una porción ya lista.'); return }
    const body = { nombre: nombre.trim(), idUnidad, estado, componentes: limpiarIngredientes(multiplicarPorPorciones(items, cuantas)),
      rendimiento: Math.round(pesoPorcion * cuantas * 1e4) / 1e4, porciones: cuantas }
    if (await onSave(mezcla?.id ?? null, body)) onClose()
  }

  return <Modal title={mezcla ? 'Editar mezcla' : 'Nueva mezcla'} onClose={onClose} actions={<BotonAyudaMezclas />}>
    <form onSubmit={guardar} className="card">
      <SimuladorMezcla quiero={porciones} onQuiero={setPorciones} componentes={multiplicarPorPorciones(items, veces)} rendimiento={pesoPorcion * veces} porciones={veces}
        mezcla={comoInsumo} insumos={insumos} unidades={unidades} existencias={existencias} />
      <TextField label="Nombre de la mezcla" maxLength={100} required value={nombre} onChange={e => setNombre(e.target.value)} />
      <SelectField label="Se mide en" required value={idUnidad} onChange={e => setIdUnidad(e.target.value)}>
        <option value="">Selecciona…</option>{unidades.filter(item => item.estado || item.id === idUnidad).map(item => <option key={item.id} value={item.id}>{item.nombre} ({item.abreviatura})</option>)}</SelectField>
      <IngredientesEditor limitarPorcion={false} titulo="¿Cuánto lleva 1 porción?" items={items} insumos={insumos.filter(item => item.id !== mezcla?.idInsumo)} unidades={unidades} onChange={setItems} />
      {filas.length > 0 && <table className="tabla"><thead><tr><th>Insumo</th><th>1 porción</th><th>{cuantas ? `${cuantas} porciones` : 'Total'}</th><th>Costo por g / ml</th><th>Costo</th></tr></thead><tbody>
        {filas.map((fila, indice) => <tr key={fila.idInsumo}><td>{fila.nombre}</td><td>{fila.cantidadTexto}</td>
          <td>{cuantas ? <strong>{totales[indice]?.cantidadTexto}</strong> : '—'}</td>
          <td>{fila.costoPorTexto ?? <span className="peligro">Sin costo</span>}</td>
          <td>{totales[indice]?.costo === null || !cuantas ? '—' : cop(totales[indice]?.costo ?? 0)}</td></tr>)}
      </tbody></table>}
      {filas.length > 0 && <p className="ayuda">1 porción lleva <strong>{composicion(items, insumos, unidades)}</strong> y cuesta <strong>{cop(costo.total)}</strong>.
        {cuantas > 0 && <> Las {cuantas} cuestan <strong>{cop(costo.total * cuantas)}</strong>.</>}</p>}
      <TextField label={`Peso de 1 porción ya lista${unidad ? ` (en ${unidad})` : ''}, opcional`} type="number" min={0} step="any"
        placeholder={suma.total > 0 ? `${suma.total} (suma de los ingredientes)` : ''} value={peso} onChange={e => setPeso(e.target.value)} />
      <p className="ayuda">Déjalo vacío para usar la suma de los ingredientes.
        {cuantas > 0 && pesoPorcion > 0 && <> En total saldrán <strong>{textoCantidad(pesoPorcion * cuantas, comoInsumo, unidades)}</strong>.</>}
        {idUnidad && suma.excluidos.length > 0 && ` No se suman (se miden en otra magnitud): ${suma.excluidos.join(', ')}.`}</p>
      {costo.sinCosto.length > 0 && <p className="ayuda peligro">El costo está incompleto: sin precio de compra en {costo.sinCosto.join(', ')}.</p>}
      <CheckField label="Activa" checked={estado} onChange={e => setEstado(e.target.checked)} />
      {error && <Notice kind="error">{error}</Notice>}
      <div className="actions"><button className="primary" type="submit">Guardar mezcla</button>
        <button type="button" className="secondary" onClick={onClose}>Cancelar</button></div>
    </form>
  </Modal>
}
