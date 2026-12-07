import { useState } from 'react'
import { cop } from '../domain/format'
import type { CambioAcompanamiento, Modalidad, Variante } from '../domain/models'

export interface ArticuloCarrito { clave: string; fuente: string; nombre: string; precio: number; adicionales: string[]; cambios: string[]; cantidad: number }
export type AgregarCarrito = (articulo: Omit<ArticuloCarrito, 'cantidad'>) => void

export function AgregarAlCarrito({ clave, nombre, precio, variantes, agregar, disponible, cambios = [] }: {
  cambios?: CambioAcompanamiento[]; clave: string; nombre: string; precio: number; variantes: Variante[]; agregar: AgregarCarrito; disponible: number | null
}) {
  const [elegidas, setElegidas] = useState<number[]>([])
  const [aviso, setAviso] = useState('')
  const [reemplazos, setReemplazos] = useState<Record<string, string>>({})
  const cambiosElegidos = cambios.filter(cambio => reemplazos[cambio.idInsumoOrigen] === cambio.idInsumo)
  const grupos = [...new Map(cambios.map(cambio => [cambio.idInsumoOrigen, cambio.nombreOrigen])).entries()]
  const seleccion = variantes.filter((_, index) => elegidas.includes(index))
  const unitario = precio + seleccion.reduce((total, item) => total + item.precioAdicional, 0) + cambiosElegidos.reduce((total, item) => total + item.precioAdicional, 0)
  return <div className="comprar-plato">
    {grupos.length > 0 && <fieldset><legend>Personaliza tus acompañamientos</legend>
      {grupos.map(([origen, nombreOrigen]) => <label key={origen}>{nombreOrigen}
        <select value={reemplazos[origen] ?? ''} onChange={e => { setReemplazos(actual => ({ ...actual, [origen]: e.target.value })); setAviso('') }}>
          <option value="">Conservar {nombreOrigen}</option>
          {cambios.filter(cambio => cambio.idInsumoOrigen === origen).map(cambio => <option key={cambio.idInsumo} value={cambio.idInsumo}>Cambiar por {cambio.nombre} · {cambio.precioAdicional === 0 ? 'sin costo' : `+${cop(cambio.precioAdicional)}`}</option>)}
        </select>
      </label>)}
    </fieldset>}
    {variantes.length > 0 && <fieldset><legend>Adicionales opcionales</legend>
      {variantes.map((item, index) => <label className="check" key={index}>
        <input type="checkbox" checked={elegidas.includes(index)} onChange={e => {
          setElegidas(actual => e.target.checked ? [...actual, index] : actual.filter(valor => valor !== index)); setAviso('')
        }} />{item.nombre} ({cop(item.precioAdicional)})
      </label>)}
    </fieldset>}
    {disponible != null && <p className="ayuda">{disponible === 0 ? 'Agotado o cupo completo en tu carrito' : `${disponible} porciones disponibles para agregar`}</p>}
    <button type="button" className="primary" disabled={disponible === 0} onClick={() => {
      agregar({ fuente: clave, clave: JSON.stringify([clave, seleccion.map(item => [item.nombre, item.precioAdicional]), cambiosElegidos.map(item => [item.idInsumoOrigen, item.idInsumo]), unitario]), nombre, precio: unitario, adicionales: seleccion.map(item => item.nombre), cambios: cambiosElegidos.map(item => `${item.nombreOrigen} por ${item.nombre}`) })
      setAviso(`${nombre} agregado al carrito`)
    }}>Agregar · {cop(unitario)}</button>
    <span role="status" className="ayuda">{aviso}</span>
  </div>
}

export function Carrito({ items, modalidad, cambiarCantidad, vaciar, restante }: {
  restante: (fuente: string) => number | null; items: ArticuloCarrito[]; modalidad: Modalidad | null; cambiarCantidad: (clave: string, cambio: number) => void; vaciar: () => void
}) {
  const cantidad = items.reduce((total, item) => total + item.cantidad, 0)
  const total = items.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  return <aside className="carrito card" aria-labelledby="carrito-titulo">
    <h2 id="carrito-titulo">Tu carrito <small>({cantidad})</small></h2>
    {modalidad && <p className="carrito-modalidad">Modalidad: <strong>{modalidad.titulo}</strong><br />{modalidad.detalle}</p>}
    {items.length === 0 ? <p className="ayuda">Agrega platos del menú o de las especialidades para preparar tu pedido.</p> : <>
      <ul className="carrito-items">{items.map(item => <li key={item.clave}>
        <strong>{item.nombre}</strong>
        {item.adicionales.length > 0 && <p className="ayuda">Con: {item.adicionales.join(', ')}</p>}
        {item.cambios.length > 0 && <p className="ayuda">Cambios: {item.cambios.join('; ')}</p>}
        <div className="carrito-linea"><span>{cop(item.precio * item.cantidad)}</span>
          <div className="carrito-cantidad">
            <button type="button" className="secondary" aria-label={`Quitar una unidad de ${item.nombre}`} onClick={() => cambiarCantidad(item.clave, -1)}>−</button>
            <span aria-label="Cantidad">{item.cantidad}</span>
            <button type="button" className="secondary" disabled={item.cantidad >= 99 || restante(item.fuente) === 0} aria-label={`Agregar una unidad de ${item.nombre}`} onClick={() => cambiarCantidad(item.clave, 1)}>+</button>
          </div>
        </div>
      </li>)}</ul>
      <div className="carrito-linea carrito-total"><strong>Total de productos</strong><strong>{cop(total)}</strong></div>
      <p className="ayuda">{modalidad?.clave.includes('domicilio') ? 'El costo de envío está pendiente de confirmar y no está incluido.' : 'Este resumen corresponde a la modalidad elegida.'}</p>
      <button type="button" className="secondary" onClick={vaciar}>Vaciar carrito</button>
      <p className="ayuda">El carrito prepara tu selección. El pedido todavía no se ha enviado.</p>
    </>}
  </aside>
}
