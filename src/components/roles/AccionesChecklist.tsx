import { estadoGrupo } from '../../domain/roles'
import type { GrupoAcciones } from '../../domain/roles'

type Props = { grupos: GrupoAcciones[]; seleccionadas: string[]; onToggle: (id: string) => void; onToggleGrupo: (grupo: GrupoAcciones, marcar: boolean) => void }
export const AccionesChecklist = ({ grupos, seleccionadas, onToggle, onToggleGrupo }: Props) => <div className="checklist">
  {grupos.length === 0 && <p className="ayuda">Aún no hay acciones. Crea una con el botón +, o ejecuta <code>npm run bootstrap</code> en el backend.</p>}
  {grupos.map(grupo => {
    const estado = estadoGrupo(grupo, seleccionadas)
    return <fieldset key={grupo.recurso} className="grupo">
      <legend><label className="check">
        <input type="checkbox" checked={estado === 'todas'} ref={input => { if (input) input.indeterminate = estado === 'algunas' }} onChange={e => onToggleGrupo(grupo, e.target.checked)} />
        <strong>{grupo.recurso}</strong></label></legend>
      {grupo.acciones.map(accion => <label key={accion.id} className="check">
        <input type="checkbox" checked={seleccionadas.includes(accion.id)} onChange={() => onToggle(accion.id)} /> {accion.codigo}</label>)}
    </fieldset>
  })}
</div>
