import { useTabs } from '../../hooks/useTabs'
import { EstacionesPanel } from './EstacionesPanel'
import { EstadosEditor } from './EstadosEditor'
import { SucursalesPanel } from './SucursalesPanel'
import { TransicionesEditor } from './TransicionesEditor'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import type { Sucursal } from '../../domain/estaciones'

type Pestana = 'estaciones' | 'estados' | 'transiciones' | 'sucursales'
const pestanas: { id: Pestana; label: string }[] = [
  { id: 'estaciones', label: 'Estaciones' }, { id: 'estados', label: 'Estados' }, { id: 'transiciones', label: 'Transiciones' }, { id: 'sucursales', label: 'Sucursales' },
]
/** Gestión de estaciones operativas: todo lo que hace el KDS se configura aquí. */
export function EstacionesPage({ token }: { token: string }) {
  const { active, select } = useTabs<Pestana>('estaciones')
  const sucursales = useEstacionesCrud<Sucursal>('sucursales', token).rows
  return <div className="gestion">
    <h1 className="titulo">Estaciones operativas</h1>
    <p className="ayuda">Necesitas permisos de administración (<code>estaciones</code>, <code>estadosflujo</code>, <code>transiciones</code>, <code>sucursales</code>).</p>
    <nav className="tabs" aria-label="Secciones">{pestanas.map(tab => <button key={tab.id} className={active === tab.id ? 'selected' : ''}
      aria-current={active === tab.id ? 'page' : undefined} onClick={() => select(tab.id)}>{tab.label}</button>)}</nav>
    {active === 'estaciones' && <EstacionesPanel token={token} />}
    {active === 'estados' && <EstadosEditor token={token} sucursales={sucursales} />}
    {active === 'transiciones' && <TransicionesEditor token={token} sucursales={sucursales} />}
    {active === 'sucursales' && <SucursalesPanel token={token} />}
  </div>
}
