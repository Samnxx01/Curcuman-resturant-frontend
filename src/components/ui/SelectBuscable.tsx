import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

export interface OpcionBuscable { id: string; etiqueta: string }
type Props = { label: string; value: string; options: OpcionBuscable[]; onChange: (id: string) => void; action?: ReactNode; placeholder?: string }

/** Quita tildes y mayúsculas para que «operacion» encuentre «Operación». */
const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Lista desplegable con buscador: se escribe para filtrar, se elige con el mouse o con ↑ ↓ Enter, y Escape cierra. */
export function SelectBuscable({ label, value, options, onChange, action, placeholder = 'Selecciona…' }: Props) {
  const id = useId()
  const [abierto, setAbierto] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [activo, setActivo] = useState(0)
  const caja = useRef<HTMLDivElement>(null)
  const seleccionada = options.find(option => option.id === value)
  const visibles = options.filter(option => normalizar(option.etiqueta).includes(normalizar(consulta.trim())))
  const cerrar = () => { setAbierto(false); setConsulta('') }
  const elegir = (opcion: OpcionBuscable | null) => { onChange(opcion?.id ?? ''); cerrar() }
  function teclas(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') { event.preventDefault(); setAbierto(true); setActivo(actual => Math.min(actual + 1, visibles.length - 1)) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActivo(actual => Math.max(actual - 1, 0)) }
    else if (event.key === 'Enter' && abierto) { event.preventDefault(); if (visibles[activo]) elegir(visibles[activo]) }
    else if (event.key === 'Escape' && abierto) { event.preventDefault(); event.stopPropagation(); cerrar() }
  }
  return <div className="field">
    <div className="label-row"><label htmlFor={id}>{label}</label>{action}</div>
    <div className="buscable" ref={caja} onBlur={event => { if (!caja.current?.contains(event.relatedTarget)) cerrar() }}>
      <input id={id} type="text" role="combobox" aria-expanded={abierto} aria-controls={`${id}-lista`} aria-autocomplete="list" autoComplete="off"
        placeholder={seleccionada ? seleccionada.etiqueta : placeholder} value={abierto ? consulta : (seleccionada?.etiqueta ?? '')}
        onFocus={() => setAbierto(true)} onClick={() => setAbierto(true)} onKeyDown={teclas}
        onChange={event => { setConsulta(event.target.value); setActivo(0); setAbierto(true) }} />
      {seleccionada && <button type="button" className="buscable-limpiar" aria-label={`Quitar ${label}`} title="Quitar selección" onClick={() => elegir(null)}>✕</button>}
      {abierto && <ul id={`${id}-lista`} role="listbox" className="buscable-lista">
        {visibles.map((option, indice) => <li key={option.id} role="option" aria-selected={option.id === value} className={indice === activo ? 'activa' : ''}
          onMouseDown={event => event.preventDefault()} onClick={() => elegir(option)} onMouseEnter={() => setActivo(indice)}>{option.etiqueta}</li>)}
        {visibles.length === 0 && <li className="vacio" role="presentation">Sin resultados para «{consulta}»</li>}
      </ul>}
    </div>
  </div>
}
