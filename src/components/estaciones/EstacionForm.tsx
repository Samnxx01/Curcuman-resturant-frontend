import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Estacion, EstadoFlujo, ReglaEstacion, Sucursal } from '../../domain/estaciones'
import { estacionVacia } from '../../domain/estacionForm'
import type { BorradorEstacion } from '../../domain/estacionForm'
import type { CatalogosEstaciones } from '../../hooks/useCatalogosEstaciones'
import { CheckField, SelectField, SelectWithAction, TextArea, TextField } from '../ui/fields'
import { ReglasEstacionModal } from './ReglasEstacionModal'
import { UsuariosRolesModal } from '../roles/UsuariosRolesModal'
import { usePersistedToggle } from '../../hooks/useToggle'
import { AlertasEditor } from './AlertasEditor'
import { DependenciasEditor } from './DependenciasEditor'
import { HorariosEditor } from './HorariosEditor'
import { ListaChecks } from './ListaChecks'

const lineas = (texto: string) => texto.split('\n').map(linea => linea.trim()).filter(Boolean)

/** Formulario con todos los campos configurables de una estación. */
export function EstacionForm({ token, reglas, inicial, sucursales, estados, estaciones, catalogos, onGuardar, onCancelar }: {
  token: string; reglas: ReglaEstacion[]; inicial: BorradorEstacion; sucursales: Sucursal[]; estados: EstadoFlujo[]; estaciones: Estacion[]; catalogos: CatalogosEstaciones
  onGuardar: (id: string | null, body: unknown) => Promise<boolean>; onCancelar: () => void
}) {
  const [d, setD] = useState(inicial)
  const gestionReglas = usePersistedToggle('modal:reglas-estacion')
  const gestionUsuarios = usePersistedToggle('modal:estacion-usuarios')
  const set = (patch: Partial<BorradorEstacion>) => setD(actual => ({ ...actual, ...patch }))
  const setPantalla = (patch: Partial<BorradorEstacion['pantalla']>) => setD(actual => ({ ...actual, pantalla: { ...actual.pantalla, ...patch } }))
  const setReglas = (patch: Partial<BorradorEstacion['reglasAprobacion']>) => setD(actual => ({ ...actual, reglasAprobacion: { ...actual.reglasAprobacion, ...patch } }))
  const num = (campo: 'capacidadMaxima' | 'tiempoMaximoSeg') => (event: { target: { value: string } }) => set({ [campo]: Number(event.target.value) })
  const reglasActivas = reglas.filter(regla => regla.estado)
  const marcada = (regla: ReglaEstacion) => d.reglas ? d.reglas.includes(regla.id)
    : d.id ? (regla.efecto === 'obligatoria' ? d.obligatoria : d.esDespacho) : regla.porDefecto
  const alternarRegla = (regla: ReglaEstacion) => set({ reglas: reglasActivas.filter(item => (item.id === regla.id ? !marcada(item) : marcada(item))).map(item => item.id) })
  const estadosSucursal = estados.filter(estado => estado.idSucursal === d.idSucursal)
  const personas = catalogos.usuarios.map(usuario => ({ id: usuario.id, etiqueta: usuario.name }))
  async function enviar(event: FormEvent) {
    event.preventDefault()
    const { id, orden, responsable, reglas: _reglas, ...resto } = d
    void orden
    void _reglas
    // Las reglas elegidas fijan las banderas del motor (obligatoria / esDespacho); una estación antigua sin tocar conserva las suyas.
    const body = { ...resto, ...(!id || d.reglas ? { reglas: reglasActivas.filter(marcada).map(regla => regla.id) } : {}), ...(responsable ? { responsable } : {}), dependencias: d.dependencias.filter(dep => dep.idEstacion) }
    if (await onGuardar(id, body)) { setD(estacionVacia(d.idSucursal)); onCancelar() }
  }
  return <><form className="card estacion-form" onSubmit={enviar}>
    <h3>{d.id ? 'Editar estación' : 'Nueva estación'}</h3>
    <fieldset><legend>General</legend>
      <TextField label="Nombre" value={d.nombre} maxLength={100} required onChange={event => set({ nombre: event.target.value })} />
      <TextArea label="Descripción" value={d.descripcion} maxLength={500} onChange={event => set({ descripcion: event.target.value })} />
      <SelectField label="Sucursal" value={d.idSucursal} required onChange={event => set({ idSucursal: event.target.value, estadosPermitidos: [] })}>
        <option value="">Selecciona…</option>{sucursales.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}</SelectField>
      <p className="ayuda">El orden lo asigna el servidor automaticamente al crear.</p>
      <SelectWithAction label="Responsable" value={d.responsable} onChange={event => set({ responsable: event.target.value })}
        action={<button type="button" className="mas" aria-label="Gestionar usuarios y roles" title="Gestionar usuarios y roles" onClick={gestionUsuarios.open}>+</button>}>
        <option value="">Sin responsable</option>{catalogos.usuarios.map(usuario => <option key={usuario.id} value={usuario.id}>{usuario.name}</option>)}</SelectWithAction>
      <ListaChecks label="Personal autorizado (vacío = cualquiera con permiso)" opciones={personas} valor={d.personalAutorizado} onChange={personalAutorizado => set({ personalAutorizado })} />
      <div className="field">
        <div className="label-row"><span>Reglas de la estación</span>
          <button type="button" className="mas" aria-label="Gestionar reglas" title="Gestionar reglas (crear, editar, eliminar)" onClick={gestionReglas.open}>+</button></div>
        {reglasActivas.length === 0 && <p className="ayuda">Aún no hay reglas activas. Créalas con el botón +.</p>}
        {reglasActivas.map(regla => <CheckField key={regla.id} label={regla.etiqueta} title={regla.descripcion} checked={marcada(regla)} onChange={() => alternarRegla(regla)} />)}
      </div>
      <CheckField label="Activa" checked={d.estado} onChange={event => set({ estado: event.target.checked })} />
    </fieldset>
    <fieldset><legend>Qué recibe</legend>
      <SelectField label="Ítems que recibe" value={d.alcanceItems} onChange={event => set({ alcanceItems: event.target.value as BorradorEstacion['alcanceItems'] })}>
        <option value="asignado">Solo los de sus categorías y productos</option><option value="pedidoCompleto">Todo el pedido</option></SelectField>
      <ListaChecks label="Categorías" opciones={catalogos.categorias.map(item => ({ id: item.id, etiqueta: item.nombre }))} valor={d.categorias} onChange={categorias => set({ categorias })} />
      <ListaChecks label="Productos" opciones={catalogos.productos.map(item => ({ id: item.id, etiqueta: item.nombre }))} valor={d.productos} onChange={productos => set({ productos })} />
    </fieldset>
    <fieldset><legend>Flujo</legend>
      <ListaChecks label="Estados permitidos (vacío = todos los de la sucursal)" opciones={estadosSucursal.map(item => ({ id: item.id, etiqueta: item.etiqueta }))} valor={d.estadosPermitidos} onChange={estadosPermitidos => set({ estadosPermitidos })} />
      <SelectField label="Ejecución" value={d.ejecucion} onChange={event => set({ ejecucion: event.target.value as BorradorEstacion['ejecucion'] })}>
        <option value="paralela">Paralela</option><option value="secuencial">Secuencial (espera a estaciones de menor orden)</option></SelectField>
      <SelectField label="Transición por defecto" value={d.transicion} onChange={event => set({ transicion: event.target.value as BorradorEstacion['transicion'] })}>
        <option value="manual">Manual</option><option value="automatica">Automática</option></SelectField>
      <TextField label="Capacidad máxima (0 = sin límite)" type="number" min={0} value={d.capacidadMaxima} onChange={num('capacidadMaxima')} />
      <TextField label="Tiempo máximo (segundos, 0 = sin límite)" type="number" min={0} value={d.tiempoMaximoSeg} onChange={num('tiempoMaximoSeg')} />
      <DependenciasEditor valor={d.dependencias} estaciones={estaciones.filter(item => item.id !== d.id && item.idSucursal === d.idSucursal)} onChange={dependencias => set({ dependencias })} />
      <HorariosEditor valor={d.horarios} onChange={horarios => set({ horarios })} />
    </fieldset>
    <fieldset><legend>Control</legend>
      <CheckField label="Requiere aprobación al finalizar" checked={d.reglasAprobacion.requiere} onChange={event => setReglas({ requiere: event.target.checked })} />
      <TextField label="Mínimo de aprobadores" type="number" min={1} value={d.reglasAprobacion.minAprobadores} onChange={event => setReglas({ minAprobadores: Number(event.target.value) })} />
      <ListaChecks label="Roles aprobadores (vacío = cualquiera)" opciones={catalogos.roles.map(rol => ({ id: rol.id, etiqueta: rol.nombre }))} valor={d.reglasAprobacion.rolesAprobadores} onChange={rolesAprobadores => setReglas({ rolesAprobadores })} />
      <CheckField label="Requiere foto al finalizar" checked={d.requiereFoto} onChange={event => set({ requiereFoto: event.target.checked })} />
      <TextArea label="Motivos de rechazo (uno por línea)" value={d.motivosRechazo.join('\n')} onChange={event => set({ motivosRechazo: lineas(event.target.value) })} />
      <AlertasEditor valor={d.alertas} usuarios={catalogos.usuarios} onChange={alertas => set({ alertas })} />
    </fieldset>
    <fieldset><legend>Dispositivos y cámaras</legend>
      {d.dispositivos.map((fila, indice) => <div className="editor-fila" key={indice}>
        <input aria-label="Tipo" placeholder="Tipo (pantalla, impresora…)" value={fila.tipo} onChange={event => set({ dispositivos: d.dispositivos.map((item, i) => (i === indice ? { ...item, tipo: event.target.value } : item)) })} />
        <input aria-label="Identificador" placeholder="Identificador" value={fila.identificador} onChange={event => set({ dispositivos: d.dispositivos.map((item, i) => (i === indice ? { ...item, identificador: event.target.value } : item)) })} />
        <button type="button" className="danger" onClick={() => set({ dispositivos: d.dispositivos.filter((_, i) => i !== indice) })}>Quitar</button></div>)}
      <button type="button" className="secondary" onClick={() => set({ dispositivos: [...d.dispositivos, { tipo: '', identificador: '' }] })}>Añadir dispositivo</button>
      <TextArea label="Cámaras (una URL por línea)" value={d.camaras.join('\n')} onChange={event => set({ camaras: lineas(event.target.value) })} />
    </fieldset>
    <fieldset><legend>Pantalla KDS</legend>
      <CheckField label="Agrupar productos iguales" checked={d.pantalla.agruparProductos} onChange={event => setPantalla({ agruparProductos: event.target.checked })} />
      <TextField label="Columnas (0 = una por estado)" type="number" min={0} max={8} value={d.pantalla.columnas} onChange={event => setPantalla({ columnas: Number(event.target.value) })} />
      <TextField label="Advertencia a partir de (% del tiempo)" type="number" min={1} value={d.pantalla.advertenciaPct} onChange={event => setPantalla({ advertenciaPct: Number(event.target.value) })} />
      <TextField label="Crítico a partir de (% del tiempo)" type="number" min={1} value={d.pantalla.criticoPct} onChange={event => setPantalla({ criticoPct: Number(event.target.value) })} />
      <TextField label="Color normal" type="color" value={d.pantalla.colorNormal} onChange={event => setPantalla({ colorNormal: event.target.value })} />
      <TextField label="Color de advertencia" type="color" value={d.pantalla.colorAdvertencia} onChange={event => setPantalla({ colorAdvertencia: event.target.value })} />
      <TextField label="Color crítico" type="color" value={d.pantalla.colorCritico} onChange={event => setPantalla({ colorCritico: event.target.value })} />
      <CheckField label="Sonido de alerta" checked={d.pantalla.sonidoActivo} onChange={event => setPantalla({ sonidoActivo: event.target.checked })} />
      <TextField label="Frecuencia (Hz)" type="number" min={100} max={4000} value={d.pantalla.frecuenciaHz} onChange={event => setPantalla({ frecuenciaHz: Number(event.target.value) })} />
      <TextField label="Duración (ms)" type="number" min={50} max={3000} value={d.pantalla.duracionMs} onChange={event => setPantalla({ duracionMs: Number(event.target.value) })} />
      <TextField label="Volumen (0 a 1)" type="number" min={0} max={1} step={0.1} value={d.pantalla.volumen} onChange={event => setPantalla({ volumen: Number(event.target.value) })} />
    </fieldset>
    <div className="actions"><button className="primary" type="submit">Guardar</button><button type="button" className="secondary" onClick={onCancelar}>Cancelar</button></div>
  </form>
  {gestionReglas.on && <ReglasEstacionModal token={token} onClose={gestionReglas.close} />}
  {gestionUsuarios.on && <UsuariosRolesModal token={token} onClose={gestionUsuarios.close} />}
  </>
}
