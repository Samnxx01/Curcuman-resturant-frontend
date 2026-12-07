import { useTabs } from '../../hooks/useTabs'
import { usePersistedToggle } from '../../hooks/useToggle'
import { CorporativoModal } from '../corporativo/CorporativoModal'
import { gestionTabs } from '../../domain/gestion'
import type { TabId } from '../../domain/gestion'
import { CategoriasPanel } from './CategoriasPanel'
import { MenuPanel } from './MenuPanel'
import { ModalidadesPanel } from './ModalidadesPanel'
import { ProductosPanel } from './ProductosPanel'

type PanelProps = { token: string; onView: (nuevaPestana: boolean) => void }
const panels: Record<TabId, (props: PanelProps) => React.ReactNode> = {
  categorias: CategoriasPanel, productos: ProductosPanel, menus: MenuPanel, modalidades: ModalidadesPanel,
}
/** `onView` abre la carta pública, que es donde se ve lo que se administra aquí. */
export function Gestion({ token, onView }: { token: string; onView: (nuevaPestana: boolean) => void }) {
  const { active, select } = useTabs<TabId>('categorias')
  const Panel = panels[active]
  const identidad = usePersistedToggle('identidad:abierta')
  return <div className="gestion">
    <h1 className="titulo">Gestión de la carta</h1>
    <div className="page-head"><p className="ayuda">Necesitas permisos de administración (<code>categorias</code>, <code>productos</code>, <code>menus</code>, <code>modalidades</code>) para guardar cambios.</p>
      <div className="actions"><button type="button" className="secondary" onClick={identidad.open}>Identidad corporativa</button></div></div>
    <nav className="tabs" aria-label="Secciones">{gestionTabs.map(tab => <button key={tab.id} className={active === tab.id ? 'selected' : ''}
      aria-current={active === tab.id ? 'page' : undefined} onClick={() => select(tab.id)}>{tab.label}</button>)}</nav>
    <Panel token={token} onView={onView} />
    {identidad.on && <CorporativoModal token={token} onClose={identidad.close} />}
  </div>
}
