import { useTabs } from '../../hooks/useTabs'
import { useToggle } from '../../hooks/useToggle'
import { useCatalogosEstaciones } from '../../hooks/useCatalogosEstaciones'
import { useEstacionesCrud } from '../../hooks/useEstacionesCrud'
import type { Sucursal } from '../../domain/estaciones'
import { ExistenciasSection } from './ExistenciasSection'
import { AyudaInventario } from './AyudaInventario'
import { BodegasSection } from './BodegasSection'
import { InsumosSection } from './InsumosSection'
import { MovimientosSection } from './MovimientosSection'
import { ProporcionadoSection } from './ProporcionadoSection'
import { ProveedoresSection } from './ProveedoresSection'
import { RecetasSection } from './RecetasSection'

type Seccion = 'existencias' | 'insumos' | 'proveedores' | 'bodegas' | 'recetas' | 'movimientos' | 'proporcionado'
const secciones: { id: Seccion; label: string }[] = [{ id: 'existencias', label: 'Existencias' }, { id: 'insumos', label: 'Insumos' }, { id: 'proveedores', label: 'Proveedores' }, { id: 'bodegas', label: 'Bodegas' }, { id: 'recetas', label: 'Recetas' }, { id: 'movimientos', label: 'Movimientos' }, { id: 'proporcionado', label: 'Proporcionado' }]
/** Inventario de insumos por estación: se descuenta solo al iniciar una preparación si la estación tiene la regla «Descuenta inventario». */
export function InventarioPanel({ token, titulo = false }: { token: string; titulo?: boolean }) {
  const sucursales = useEstacionesCrud<Sucursal>('sucursales', token).rows
  const { active, select } = useTabs<Seccion>('existencias')
  const catalogos = useCatalogosEstaciones(token)
  const ayuda = useToggle()
  return <div className={titulo ? 'gestion' : undefined}>
    {titulo && <h1 className="titulo">Inventario de insumos</h1>}
    <p className="ayuda">Cada estación y cada bodega (las creas en la pestaña Bodegas) llevan su propia existencia; no hay ningún lugar implícito. Para descontar al preparar, crea la receta de cada producto y marca las reglas «Descuenta inventario» (y «Bloquea si no hay stock», si quieres impedir preparar sin insumos) en la estación.</p>
    {ayuda.on && <AyudaInventario seccion={active} onClose={ayuda.close} />}
    <nav className="tabs" aria-label="Inventario">{secciones.map(tab => <button key={tab.id} className={active === tab.id ? 'selected' : ''} onClick={() => select(tab.id)}>{tab.label}</button>)}
      <button type="button" className="mas" aria-label="Ayuda sobre este módulo" title="Ayuda: cómo funciona este módulo" onClick={ayuda.open}>?</button></nav>
    {active === 'existencias' && <ExistenciasSection token={token} sucursales={sucursales} />}
    {active === 'insumos' && <InsumosSection token={token} />}
    {active === 'proveedores' && <ProveedoresSection token={token} />}
    {active === 'bodegas' && <BodegasSection token={token} sucursales={sucursales} />}
    {active === 'recetas' && <RecetasSection token={token} productos={catalogos.productos} sucursales={sucursales} />}
    {active === 'movimientos' && <MovimientosSection token={token} />}
    {active === 'proporcionado' && <ProporcionadoSection token={token} />}
  </div>
}
