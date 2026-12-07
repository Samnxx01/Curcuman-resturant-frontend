import { useVitrina } from '../hooks/useVitrina'
import { useModalidad } from '../hooks/useModalidad'
import { PARAMETRO_ESPECIALIDAD, publicarEspecialidades, seleccionarEspecialidad, useEspecialidades } from '../hooks/useEspecialidades'
import { useEffect, useRef, useState } from 'react'
import { Carrito, AgregarAlCarrito } from './Carrito'
import type { AgregarCarrito, ArticuloCarrito } from './Carrito'
import { ModalidadElegida, ModalidadEntrada } from './ModalidadSelector'
import { cop, fechaLarga } from '../domain/format'
import type { CategoriaCarta, MenuDia, Producto } from '../domain/models'

type CompraProps = { agregar: AgregarCarrito; restante: (fuente: string) => number | null }

const Plato = ({ producto, agregar, restante }: { producto: Producto } & CompraProps) => <li className="plato">
  {producto.imagen && <img className="plato-img" src={producto.imagen} alt={producto.nombre} loading="lazy" />}
  <div className="plato-linea"><h3>{producto.nombre}{producto.nuevo && <span className="nuevo">NEW</span>}</h3><span className="precio">{cop(producto.precio)}</span></div>
  {producto.descripcion && <p>{producto.descripcion}</p>}
  <AgregarAlCarrito disponible={restante(`producto:${producto.id}`)} clave={`producto:${producto.id}`} nombre={producto.nombre} precio={producto.precio} variantes={producto.variantes} agregar={agregar} />
</li>

const MenuDelDia = ({ menu, agregar, restante }: { menu: MenuDia } & CompraProps) => <section className="bloque" aria-labelledby="menu-dia">
  <h2 id="menu-dia">Menú del día <small>{fechaLarga(menu.fecha)}</small></h2>
  <ol className="opciones">{menu.opciones.map(opcion => <li key={opcion.orden} className="plato">
    {opcion.imagen && <img className="plato-img" src={opcion.imagen} alt={opcion.nombre} loading="lazy" />}
    <span className="opcion-n">Opción {opcion.orden}</span>
    <div className="plato-linea"><h3>{opcion.nombre}</h3><span className="precio">{cop(opcion.precio)}</span></div>
    {opcion.descripcion && <p>Compuesto: {opcion.descripcion}</p>}
    {opcion.acompanamientos && <p>Acompañamiento: {opcion.acompanamientos}</p>}
    <AgregarAlCarrito cambios={opcion.cambios} disponible={restante(`menu:${menu.fecha}:${opcion.orden}`)} clave={`menu:${menu.fecha}:${opcion.orden}`} nombre={opcion.nombre} precio={opcion.precio} variantes={opcion.variantes} agregar={agregar} />
  </li>)}</ol>
  {menu.nota && <p className="nota">{menu.nota}</p>}
</section>

const Categoria = ({ categoria, agregar, restante }: { categoria: CategoriaCarta } & CompraProps) => <section className="bloque" aria-labelledby={`cat-${categoria.id}`}>
  <h2 id={`cat-${categoria.id}`}>{categoria.nombre}</h2>
  <ul className="platos">{categoria.productos.map(producto => <Plato key={producto.id} producto={producto} agregar={agregar} restante={restante} />)}</ul>
</section>

export function Vitrina() {
  const { carta, menu, modalidades, loading, error, empty } = useVitrina()
  const { modalidad, elegir, cambiar } = useModalidad(modalidades)
  const [items, setItems] = useState<ArticuloCarrito[]>([])
  const limites = new Map<string, number | null>(carta.flatMap(c => c.productos.map(p => [`producto:${p.id}`, p.stock ?? null] as const)))
  for (const opcion of menu?.opciones ?? []) limites.set(`menu:${menu!.fecha}:${opcion.orden}`, opcion.stock ?? null)
  const cupo = (fuente: string) => limites.has(fuente) ? limites.get(fuente)! : 0
  const usadas = (lista: ArticuloCarrito[], fuente: string) => lista.filter(item => item.fuente === fuente).reduce((total, item) => total + item.cantidad, 0)
  const restante = (fuente: string) => { const limite = cupo(fuente); return limite == null ? null : Math.max(0, limite - usadas(items, fuente)) }
  const agregar: AgregarCarrito = articulo => setItems(actual => {
    const limite = cupo(articulo.fuente)
    if (limite != null && usadas(actual, articulo.fuente) >= limite) return actual
    return actual.some(item => item.clave === articulo.clave)
      ? actual.map(item => item.clave === articulo.clave ? { ...item, cantidad: Math.min(99, item.cantidad + 1) } : item)
      : [...actual, { ...articulo, cantidad: 1 }]
  })
  const cambiarCantidad = (clave: string, cambio: number) => setItems(actual => {
    const elegido = actual.find(item => item.clave === clave)
    if (!elegido) return actual
    const limite = cupo(elegido.fuente)
    if (cambio > 0 && limite != null && usadas(actual, elegido.fuente) >= limite) return actual
    return actual.map(item => item.clave === clave ? { ...item, cantidad: Math.min(99, item.cantidad + cambio) } : item).filter(item => item.cantidad > 0)
  })
  // Las categorías pasan a la barra de navegación como «Especialidades» (solo mientras se ve la carta).
  const { seleccionada } = useEspecialidades()
  // Una pestaña abierta desde «Especialidades» trae la elegida en la URL; se lee al montar (antes de que el router limpie la dirección).
  const pendiente = useRef(new URLSearchParams(window.location.search).get(PARAMETRO_ESPECIALIDAD))
  // La carta solo ofrece las categorías marcadas como especialidad; las demás no se listan.
  const especialidades = carta.filter(categoria => categoria.esEspecialidad)
  const abierta = especialidades.find(categoria => categoria.id === seleccionada)
  const visible = !(modalidades.length > 0 && !modalidad)
  useEffect(() => {
    publicarEspecialidades(visible ? carta.filter(categoria => categoria.esEspecialidad).map(categoria => ({ id: categoria.id, nombre: categoria.nombre })) : [])
    return () => publicarEspecialidades([])
  }, [carta, visible])
  useEffect(() => {
    const id = pendiente.current
    if (!id || loading) return
    pendiente.current = null
    if (carta.some(categoria => categoria.id === id && categoria.esEspecialidad)) seleccionarEspecialidad(id)
  }, [carta, loading])
  // Si la empresa parametrizó modalidades, hay que elegir una primero; sin ninguna activa se ve la carta directamente.
  if (!loading && !error && modalidades.length > 0 && !modalidad) return <div className="vitrina"><ModalidadEntrada modalidades={modalidades} onElegir={elegir} /></div>
  return <div className="vitrina">
    <h1 className="titulo">Menú</h1>
    {modalidad && <ModalidadElegida modalidad={modalidad} onCambiar={cambiar} />}
    {loading && <p role="status" className="estado">Preparando la carta…</p>}
    {error && <p role="alert" className="estado error">{error}</p>}
    <div className="tienda-grid"><div>
    {menu && <MenuDelDia menu={menu} agregar={agregar} restante={restante} />}
    {/* Solo se ven los platos de la especialidad que se abre desde el menú. */}
    {abierta && <Categoria key={abierta.id} categoria={abierta} agregar={agregar} restante={restante} />}
    {!abierta && especialidades.length > 0 && <p className="estado">Elige una especialidad en el menú «Especialidades» para ver sus platos.</p>}
    {!loading && !error && (empty || (!menu && especialidades.length === 0)) && <p className="estado">La carta aún no está disponible. Vuelve pronto.</p>}
    </div>{!loading && !error && <Carrito restante={restante} items={items} modalidad={modalidad} cambiarCantidad={cambiarCantidad} vaciar={() => setItems([])} />}</div>
  </div>
}
