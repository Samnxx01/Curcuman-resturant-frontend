import { useState } from 'react'
import { useInventarioCrud } from '../../hooks/useInventarioCrud'
import { compatibles, formatoCantidad, textoPeso, unidadDe } from '../../domain/inventario'
import type { Existencia, Insumo, UnidadMedida } from '../../domain/inventario'
import { costoPromedioInsumo, pesoDeUnidad, porcionar } from '../../domain/porcionado'
import type { ModoPorcionado } from '../../domain/porcionado'
import { cop } from '../../domain/format'
import { Preloader } from '../ui/Preloader'
import { Notice, SelectField, TextField } from '../ui/fields'

/** Proporcionado: cuánto pesa y cuánto cuesta cada porción al dividir un insumo (p. ej. una pechuga de 250 g en 10 rodajas). Solo calcula. */
export function ProporcionadoSection({ token }: { token: string }) {
  const insumos = useInventarioCrud<Insumo>('insumos', token)
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token).rows
  const existencias = useInventarioCrud<Existencia>('existencias', token).rows
  const [idInsumo, setIdInsumo] = useState('')
  const [idUnidad, setIdUnidad] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [modo, setModo] = useState<ModoPorcionado>('numero')
  const [valor, setValor] = useState('')
  const [costo, setCosto] = useState('')

  const insumo = insumos.rows.find(item => item.id === idInsumo)
  const propia = unidades.find(item => item.id === insumo?.idUnidad)
  const elegida = unidades.find(item => item.id === (idUnidad || insumo?.idUnidad))
  // Todo se calcula en la unidad de stock del insumo; lo escrito en otra compatible (g ↔ kg) se convierte.
  const factor = propia && elegida ? elegida.factor / propia.factor : 1
  const enStock = Number(cantidad) * factor
  const promedio = costoPromedioInsumo(existencias, idInsumo)
  const costoLote = costo.trim() !== '' ? Number(costo) : promedio !== null && enStock > 0 ? promedio * enStock : null
  const resultado = insumo ? porcionar(enStock, modo, modo === 'numero' ? Number(valor) : Number(valor) * factor, costoLote) : null
  const abreviatura = elegida?.abreviatura ?? unidadDe(insumo, unidades)
  const peso = pesoDeUnidad(existencias, insumo, unidades)

  if (insumos.loading) return <Preloader />
  return <div className="panel-grid">
    <form className="card" onSubmit={e => e.preventDefault()}>
      <h3>Proporcionar un insumo</h3>
      {insumos.error && <Notice kind="error">{insumos.error}</Notice>}
      <SelectField label="Insumo" value={idInsumo} onChange={e => { setIdInsumo(e.target.value); setIdUnidad(''); setCosto('') }}>
        <option value="">Selecciona…</option>{insumos.rows.filter(item => item.estado).map(item => <option key={item.id} value={item.id}>{item.nombre} ({unidadDe(item, unidades)})</option>)}</SelectField>
      <TextField label="Cantidad total que vas a repartir" type="number" min={0} step="any" value={cantidad} onChange={e => setCantidad(e.target.value)} />
      {insumo && compatibles(insumo, unidades).length > 1 && <SelectField label="Unidad" value={idUnidad || insumo.idUnidad || ''} onChange={e => setIdUnidad(e.target.value)}>
        {compatibles(insumo, unidades).map(item => <option key={item.id} value={item.id}>{item.abreviatura}</option>)}</SelectField>}
      <SelectField label="Calcular por" value={modo} onChange={e => { setModo(e.target.value as ModoPorcionado); setValor('') }}>
        <option value="numero">Número de porciones</option><option value="tamano">Tamaño de cada porción</option></SelectField>
      <TextField label={modo === 'numero' ? 'Número de porciones' : `Tamaño de cada porción (${abreviatura})`} type="number" min={0} step={modo === 'numero' ? 1 : 'any'} value={valor} onChange={e => setValor(e.target.value)} />
      <TextField label="Costo de esa cantidad (centavos, opcional)" type="number" min={0} step={1} value={costo} onChange={e => setCosto(e.target.value)}
        placeholder={promedio !== null && enStock > 0 ? String(Math.round(promedio * enStock)) : ''} />
      <p className="ayuda">{costo.trim() !== '' ? <>Usando el costo que escribiste: <strong>{cop(Number(costo))}</strong>.</>
        : promedio !== null ? <>Se usa el costo promedio del inventario: <strong>{cop(promedio)}</strong> por {unidadDe(insumo, unidades)}.</>
          : insumo ? 'Este insumo aún no tiene costo registrado: escríbelo aquí o registra una entrada con su costo.' : 'Si lo dejas vacío se usa el costo promedio del inventario.'}</p>
    </form>
    <div className="card">
      <h3>Resultado</h3>
      {!resultado ? <p className="ayuda">Elige el insumo, escribe la cantidad y las porciones.</p> : <>
        <table className="tabla"><tbody>
          <tr><th>Porciones</th><td><strong>{resultado.porciones}</strong></td></tr>
          <tr><th>Cada porción</th><td><strong>{formatoCantidad(resultado.tamano / factor)} {abreviatura}</strong>{peso && <> · pesa {textoPeso(peso.peso * resultado.tamano, peso.idUnidad, unidades)}</>}</td></tr>
          <tr><th>Costo total</th><td>{resultado.costoLote === null ? '—' : cop(resultado.costoLote)}</td></tr>
          <tr><th>Costo por porción</th><td><strong>{resultado.costoPorPorcion === null ? '—' : cop(resultado.costoPorPorcion)}</strong></td></tr>
          {resultado.sobrante > 0 && <tr><th>Sobrante</th><td>{formatoCantidad(resultado.sobrante / factor)} {abreviatura}</td></tr>}
        </tbody></table>
        <h4>Cómo se calculó</h4>
        <ul className="ayuda-lista">
          <li>{modo === 'numero'
            ? <>{formatoCantidad(enStock / factor)} {abreviatura} repartidos en {resultado.porciones} porciones = <strong>{formatoCantidad(resultado.tamano / factor)} {abreviatura} cada una</strong></>
            : <>{formatoCantidad(enStock / factor)} {abreviatura} en porciones de {formatoCantidad(resultado.tamano / factor)} {abreviatura} = <strong>{resultado.porciones} porciones</strong></>}</li>
          {resultado.costoLote !== null && resultado.costoPorPorcion !== null && <>
            <li>Esos {formatoCantidad(enStock / factor)} {abreviatura} cuestan <strong>{cop(resultado.costoLote)}</strong>{costo.trim() === '' && promedio !== null && <> ({cop(promedio)} por {unidadDe(insumo, unidades)} × {formatoCantidad(enStock)})</>}</li>
            <li>Cada porción de {formatoCantidad(resultado.tamano / factor)} {abreviatura} cuesta <strong>{cop(resultado.costoPorPorcion)}</strong></li>
          </>}
        </ul>
        <p className="ayuda">Es solo un cálculo: no modifica las existencias.</p>
      </>}
    </div>
  </div>
}
