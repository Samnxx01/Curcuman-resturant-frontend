import { useToggle } from '../../hooks/useToggle'

export const FormActions = ({ editing, onCancel }: { editing: boolean; onCancel: () => void }) =>
  <div className="actions"><button className="primary" type="submit">Guardar</button>
    {editing && <button type="button" className="secondary" onClick={onCancel}>Cancelar</button>}</div>

/** Un solo botón "Ver" con sus dos formas de abrir la vista. */
function VerMenu({ onView }: { onView: (nuevaPestana: boolean) => void }) {
  const menu = useToggle()
  const elegir = (nueva: boolean) => { menu.close(); onView(nueva) }
  return <div className="ver-menu">
    <button type="button" className="secondary" aria-haspopup="menu" aria-expanded={menu.on} onClick={menu.toggle}>Ver ▾</button>
    {menu.on && <div className="ver-opciones" role="menu">
      <button type="button" role="menuitem" onClick={() => elegir(false)}>En esta pestaña</button>
      <button type="button" role="menuitem" onClick={() => elegir(true)}>En una pestaña nueva ↗</button>
    </div>}
  </div>
}
export const RowActions = ({ onView, onEdit, onRemove }: { onView?: (nuevaPestana: boolean) => void; onEdit: () => void; onRemove: () => void }) =>
  <td className="row-actions">{onView && <VerMenu onView={onView} />}<button className="secondary" onClick={onEdit}>Editar</button><button className="danger" onClick={onRemove}>Eliminar</button></td>
