import { useEffect, useState } from 'react'
import { useKds, useAhora } from '../../hooks/useKds'
import { useServices } from '../../context/services'
import { ordenarCola } from '../../domain/estaciones'
import type { OrdenKds } from '../../domain/estaciones'
import type { User } from '../../domain/models'
import { AgrupadorProductos } from './AgrupadorProductos'
import { AlertaSonora } from './AlertaSonora'
import { EstadoConexion } from './EstadoConexion'
import { ReasignarDialog } from './ReasignarDialog'
import { TicketCard } from './TicketCard'

/** Pantalla KDS de una estación. Solo recibe su id: columnas, colores, umbrales, sonido y agrupación vienen del backend. */
export function KdsScreen({ estacionId, token }: { estacionId: string; token: string }) {
  const { store, vista } = useKds(token, estacionId)
  const { users } = useServices()
  const ahora = useAhora()
  const [usuarios, setUsuarios] = useState<User[]>([])
  const [reasignando, setReasignando] = useState<OrdenKds | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    users.list(token, controller.signal).then(setUsuarios).catch(() => undefined)
    return () => controller.abort()
  }, [users, token])
  const paquete = vista.paquete
  if (!paquete) return <section className="kds"><EstadoConexion vista={vista} /><p className="estado">Cargando la estación…</p></section>
  const { estacion, estados } = paquete
  const nombres = Object.fromEntries(usuarios.map(usuario => [usuario.id, usuario.name]))
  const columnas = estados.filter(estado => !estado.esFinal)
  const ordenes = ordenarCola(vista.ordenes)
  const ancho = estacion.pantalla.columnas > 0 ? estacion.pantalla.columnas : Math.max(1, columnas.length)
  const señales = vista.nuevas + vista.alertas
  return <section className="kds" aria-label={`KDS ${estacion.nombre}`}>
    <header className="kds-cabecera">
      <h1 className="titulo">{estacion.nombre}</h1>
      <EstadoConexion vista={vista} />
      <AlertaSonora sonido={estacion.pantalla} disparos={señales} onReconocer={store.reconocerAvisos} />
    </header>
    {estacion.pantalla.agruparProductos && <AgrupadorProductos ordenes={ordenes} />}
    <div className="kds-columnas" style={{ gridTemplateColumns: `repeat(${ancho}, minmax(15rem, 1fr))` }}>
      {columnas.map(columna => {
        const tickets = ordenes.filter(orden => orden.estadoActual === columna.id)
        return <section key={columna.id} className="kds-columna" aria-label={columna.etiqueta}>
          <h2 style={{ borderColor: columna.color }}>{columna.etiqueta} <small>({tickets.length})</small></h2>
          {tickets.map(orden => <TicketCard key={orden.id} orden={orden} paquete={paquete} ahora={ahora} offsetMs={vista.offsetMs} nombres={nombres}
            onTransicion={store.transicionar} onReasignar={setReasignando} />)}
          {tickets.length === 0 && <p className="vacio">Sin tickets</p>}
        </section>
      })}
    </div>
    {reasignando && <ReasignarDialog orden={reasignando} usuarios={usuarios} permitidos={estacion.personalAutorizado}
      onConfirmar={idUsuario => store.reasignar(reasignando, idUsuario)} onClose={() => setReasignando(null)} />}
  </section>
}
