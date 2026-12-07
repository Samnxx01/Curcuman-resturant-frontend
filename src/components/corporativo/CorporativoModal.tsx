import type { CSSProperties } from 'react'
import { usePersistedValue, useToggle } from '../../hooks/useToggle'
import { useCorporativoForm } from '../../hooks/useCorporativoForm'
import { useEffect, useState } from 'react'
import { DISPOSITIVOS, dispositivoPara, textoPie, variablesTema } from '../../domain/corporativo'
import type { Colores, Dispositivo } from '../../domain/corporativo'
import { AyudaCorporativo } from './AyudaCorporativo'
import { listarZonas } from '../../domain/zonas'
import { SelectBuscable } from '../ui/SelectBuscable'
import { Modal } from '../ui/Modal'
import { RedesEditor } from './RedesEditor'
import { LogoMarca } from '../ui/LogoMarca'
import { Preloader } from '../ui/Preloader'
import { CheckField, Notice, SelectField, TextField } from '../ui/fields'

type Pestana = 'datos' | 'colores' | 'logo' | 'precarga' | 'responsive'
const pestanas: { id: Pestana; label: string }[] = [{ id: 'datos', label: 'Datos' }, { id: 'colores', label: 'Colores' }, { id: 'logo', label: 'Logo' }, { id: 'precarga', label: 'Precarga' }, { id: 'responsive', label: 'Responsive' }]
const etiquetasColor: Record<keyof Colores, string> = {
  fondo: 'Fondo', superficie: 'Superficie (tarjetas)', texto: 'Texto', textoSuave: 'Texto suave', primario: 'Color principal', primarioClaro: 'Principal claro', borde: 'Bordes', peligro: 'Error / peligro', exito: 'Éxito',
}
/** Ancho actual de la ventana, para decir qué tramo del responsive se está aplicando. */
function useAncho() {
  const [ancho, setAncho] = useState(window.innerWidth)
  useEffect(() => { const alCambiar = () => setAncho(window.innerWidth); window.addEventListener('resize', alCambiar); return () => window.removeEventListener('resize', alCambiar) }, [])
  return ancho
}
const zonas = listarZonas()
/** Campo numérico opcional: vacío = «sin definir» (no se guarda ni se aplica). */
function NumeroOpcional({ label, value, onChange, min, max }: { label: string; value: number | undefined; onChange: (valor: number | undefined) => void; min: number; max: number }) {
  return <TextField label={label} type="number" min={min} max={max} placeholder="Automático" value={value ?? ''}
    onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
}
const conValor = <T,>(mapa: Partial<Record<Dispositivo, T>>, clave: Dispositivo, valor: T | undefined): Partial<Record<Dispositivo, T>> => {
  const copia = { ...mapa }
  if (valor === undefined) delete copia[clave]; else copia[clave] = valor
  return copia
}
const HEX = /^#[0-9a-fA-F]{6}$/

/** Selector de color con campo de texto #RRGGBB sincronizado. */
function ColorCampo({ label, value, onChange }: { label: string; value: string; onChange: (valor: string) => void }) {
  return <label>{label}<span className="color-campo">
    <input type="color" value={HEX.test(value) ? value : '#000000'} onChange={e => onChange(e.target.value)} aria-label={`${label} (selector)`} />
    <input type="text" value={value} maxLength={7} onChange={e => onChange(e.target.value)} aria-invalid={!HEX.test(value)} />
  </span></label>
}

/** Parametriza datos corporativos, paleta de colores, estilo del logo y diseño del preloader, con vista previa en vivo. */
export function CorporativoModal({ token, onClose }: { token: string; onClose: () => void }) {
  const form = useCorporativoForm(token)
  const [active, select] = usePersistedValue<Pestana>('identidad:pestana', 'datos', pestanas.map(tab => tab.id))
  const ayuda = useToggle()
  const ancho = useAncho()
  const d = form.draft
  const actual = dispositivoPara(ancho, d.responsive)
  const tema = variablesTema(d.colores) as CSSProperties
  return <Modal title="Identidad corporativa" onClose={onClose}
    actions={<button type="button" className="mas" aria-label="Ayuda sobre la identidad corporativa" title="Ayuda" onClick={ayuda.open}>?</button>}>
    {ayuda.on && <AyudaCorporativo onClose={ayuda.close} />}
    {form.error && <Notice kind="error">{form.error}</Notice>}
    <p role="status" aria-live="polite" className={form.estado.tipo === 'error' ? 'notice error' : 'ayuda'}>{form.estado.mensaje || 'Los cambios se ven al instante y se guardan automáticamente.'}</p>
    {form.loading ? <Preloader /> : <div className="corp-grid">
      <div>
        <nav className="tabs" aria-label="Secciones">{pestanas.map(tab => <button key={tab.id} type="button" className={active === tab.id ? 'selected' : ''} onClick={() => select(tab.id)}>{tab.label}</button>)}</nav>
        {active === 'datos' && <div className="corp-campos">
          <TextField label="Nombre comercial" maxLength={100} value={d.nombre} onChange={e => form.cambiar({ nombre: e.target.value })} required />
          <TextField label="Eslogan" maxLength={100} value={d.eslogan} onChange={e => form.cambiar({ eslogan: e.target.value })} />
          <TextField label="Razón social" maxLength={150} value={d.razonSocial} onChange={e => form.cambiar({ razonSocial: e.target.value })} />
          <TextField label="NIT" maxLength={30} value={d.nit} onChange={e => form.cambiar({ nit: e.target.value })} />
          <TextField label="Teléfono" maxLength={30} value={d.telefono} onChange={e => form.cambiar({ telefono: e.target.value })} />
          <TextField label="Correo" type="email" maxLength={150} value={d.correo} onChange={e => form.cambiar({ correo: e.target.value })} />
          <TextField label="Dirección" maxLength={200} value={d.direccion} onChange={e => form.cambiar({ direccion: e.target.value })} />
          <TextField label="Sitio web" maxLength={200} value={d.sitioWeb} onChange={e => form.cambiar({ sitioWeb: e.target.value })} />
          <RedesEditor redes={d.redes} onChange={redes => form.cambiar({ redes })} />
          <SelectBuscable label="Zona horaria de la empresa" value={d.zonaHoraria} options={zonas} onChange={id => form.cambiar({ zonaHoraria: id || 'America/Bogota' })} />
          <TextField label="Año del pie de página" type="number" min={1900} max={9999} placeholder="Automático (año actual)" value={d.anio ?? ''}
            onChange={e => form.cambiar({ anio: e.target.value === '' ? null : Number(e.target.value) })} />
          <TextField label="Texto del pie de página" maxLength={250} placeholder="© {anio} {nombre} {eslogan}" value={d.pie} onChange={e => form.cambiar({ pie: e.target.value })} />
          <p className="ayuda">Puedes usar: <code>{'{anio}'}</code> <code>{'{nombre}'}</code> <code>{'{eslogan}'}</code> <code>{'{razonSocial}'}</code> <code>{'{nit}'}</code> <code>{'{telefono}'}</code> <code>{'{correo}'}</code> <code>{'{direccion}'}</code> <code>{'{sitioWeb}'}</code>. Si lo vacías se usa «© año nombre eslogan». Si dejas el año vacío, <code>{'{anio}'}</code> toma solo el año actual de la zona horaria; si escribes uno, se usa ese hasta que lo cambies.</p>
        </div>}
        {active === 'colores' && <div className="corp-campos">
          {(Object.keys(etiquetasColor) as (keyof Colores)[]).map(clave => <ColorCampo key={clave} label={etiquetasColor[clave]} value={d.colores[clave]} onChange={valor => form.cambiarColores({ [clave]: valor })} />)}
        </div>}
        {active === 'logo' && <div className="corp-campos">
          <TextField label="Monograma (hasta 4 letras)" maxLength={4} value={d.logo.texto} onChange={e => form.cambiarLogo({ texto: e.target.value })} />
          {d.logo.imagen.startsWith('data:')
            ? <p className="ayuda">Imagen subida. <button type="button" className="peligro" onClick={() => form.cambiarLogo({ imagen: '' })}>Quitar imagen</button></p>
            : <TextField label="Imagen del logo (URL, opcional)" maxLength={500} placeholder="https://… o /logo.png" value={d.logo.imagen} onChange={e => form.cambiarLogo({ imagen: e.target.value })} />}
          <label>{d.logo.imagen ? 'Reemplazar imagen' : 'O sube una imagen'}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={e => { const archivo = e.target.files?.[0]; e.target.value = ''; if (archivo) void form.subirLogo(archivo) }} />
          </label>
          <p className="ayuda">La imagen se reduce automáticamente (máx. 256 px) y se guarda con la identidad. PNG, JPG, WebP o GIF de hasta 5 MB.</p>
          <SelectField label="Forma" value={d.logo.forma} onChange={e => form.cambiarLogo({ forma: e.target.value as typeof d.logo.forma })}>
            <option value="circulo">Círculo</option><option value="cuadrado">Cuadrado</option><option value="redondeado">Redondeado</option><option value="sinMarco">Sin marco</option>
          </SelectField>
          <SelectField label="Tipografía" value={d.logo.tipografia} onChange={e => form.cambiarLogo({ tipografia: e.target.value as typeof d.logo.tipografia })}>
            <option value="display">Titulares (Oswald)</option><option value="body">Texto (Lora)</option>
          </SelectField>
          <TextField label={`Tamaño (${d.logo.tamano}px)`} type="range" min={24} max={96} value={d.logo.tamano} onChange={e => form.cambiarLogo({ tamano: Number(e.target.value) })} />
          <TextField label={`Grosor del borde (${d.logo.grosorBorde}px)`} type="range" min={0} max={6} value={d.logo.grosorBorde} onChange={e => form.cambiarLogo({ grosorBorde: Number(e.target.value) })} />
          <ColorCampo label="Color del borde" value={d.logo.colorBorde} onChange={valor => form.cambiarLogo({ colorBorde: valor })} />
          <ColorCampo label="Color del monograma" value={d.logo.colorTexto} onChange={valor => form.cambiarLogo({ colorTexto: valor })} />
          <ColorCampo label="Color de fondo" value={d.logo.colorFondo} onChange={valor => form.cambiarLogo({ colorFondo: valor })} />
          <CheckField label="Mostrar nombre y eslogan junto al logo" checked={d.logo.mostrarNombre} onChange={e => form.cambiarLogo({ mostrarNombre: e.target.checked })} />
        </div>}
        {active === 'precarga' && <div className="corp-campos">
          <SelectField label="Animación" value={d.precarga.tipo} onChange={e => form.cambiarPrecarga({ tipo: e.target.value as typeof d.precarga.tipo })}>
            <option value="spinner">Círculo giratorio</option><option value="puntos">Puntos saltarines</option><option value="barra">Barra</option><option value="pulso">Pulso</option>
          </SelectField>
          <TextField label={`Tamaño (${d.precarga.tamano}px)`} type="range" min={16} max={96} value={d.precarga.tamano} onChange={e => form.cambiarPrecarga({ tamano: Number(e.target.value) })} />
          <ColorCampo label="Color de la animación" value={d.precarga.color} onChange={valor => form.cambiarPrecarga({ color: valor })} />
          <ColorCampo label="Color de la pista" value={d.precarga.colorFondo} onChange={valor => form.cambiarPrecarga({ colorFondo: valor })} />
          <TextField label="Texto" maxLength={60} value={d.precarga.texto} onChange={e => form.cambiarPrecarga({ texto: e.target.value })} />
          <CheckField label="Mostrar texto" checked={d.precarga.mostrarTexto} onChange={e => form.cambiarPrecarga({ mostrarTexto: e.target.checked })} />
        </div>}
        {active === 'responsive' && <div className="corp-campos">
          {actual
            ? <p className="notice success">Tu pantalla mide <strong>{ancho}px</strong>: se aplica <strong>{DISPOSITIVOS[actual.id]}</strong>{actual.escala !== undefined && <> con escala <strong>{actual.escala} %</strong></>}.</p>
            : <p className="ayuda">Tu pantalla mide <strong>{ancho}px</strong> y ningún tramo parametrizado la cubre: se usa el diseño automático (columnas, tablas y menú se ajustan solos).</p>}
          <p className="ayuda">No hay medidas por defecto: solo se aplica lo que definas aquí. Deja un campo vacío para no usarlo. Los anchos (px) deben ir de menor a mayor; la escala es la tipografía de toda la interfaz (100 % = 16 px) y el ancho máximo limita el contenido (rem).</p>
          {(Object.keys(DISPOSITIVOS) as Dispositivo[]).map(clave => <fieldset key={clave} className="grupo"><legend>{DISPOSITIVOS[clave]}</legend>
            <NumeroOpcional label={`Ancho en px (${clave === 'movil' || clave === 'tableta' ? 'hasta' : 'desde'} este ancho)`} min={320} max={7680} value={d.responsive.puntos[clave]} onChange={valor => form.cambiarResponsive({ puntos: conValor(d.responsive.puntos, clave, valor) })} />
            <NumeroOpcional label="Escala de la interfaz (%)" min={50} max={300} value={d.responsive.escalas[clave]} onChange={valor => form.cambiarResponsive({ escalas: conValor(d.responsive.escalas, clave, valor) })} />
            {clave !== 'movil' && clave !== 'tableta' && <NumeroOpcional label="Ancho máximo del contenido (rem)" min={40} max={250} value={d.responsive.anchos[clave]} onChange={valor => form.cambiarResponsive({ anchos: conValor(d.responsive.anchos, clave, valor) })} />}
          </fieldset>)}
          <fieldset className="grupo"><legend>Pantallas táctiles y modales</legend>
            <NumeroOpcional label="Tamaño mínimo de botones y campos (px)" min={32} max={64} value={d.responsive.tactilMinimo} onChange={valor => form.cambiarResponsive({ tactilMinimo: valor })} />
            <CheckField label="Modales a pantalla completa en el móvil" checked={Boolean(d.responsive.modalPantallaCompleta)} onChange={e => form.cambiarResponsive({ modalPantallaCompleta: e.target.checked || undefined })} />
          </fieldset>
        </div>}
        <div className="actions">
          <button type="button" className="secondary" onClick={form.restablecer}>Restablecer diseño</button>

        </div>
      </div>
      <aside className="vista-previa" aria-label="Vista previa">
        <div className="muestra" style={{ ...tema, background: d.colores.fondo, color: d.colores.texto }}>
          <h3 style={{ color: d.colores.primario }}>Vista previa</h3>
          <span className="brand" style={{ color: d.colores.texto }}><LogoMarca logo={d.logo} />
            {d.logo.mostrarNombre && <span style={{ fontFamily: d.logo.tipografia === 'display' ? 'var(--display)' : 'var(--body)' }}>{d.nombre}{d.eslogan && <small style={{ color: d.colores.textoSuave }}>{d.eslogan}</small>}</span>}</span>
          <small style={{ color: d.colores.textoSuave }}>{textoPie(d)}</small>
          <div style={{ background: d.colores.superficie, border: `1px solid ${d.colores.borde}`, borderRadius: 8, padding: '.75rem' }}>
            <strong style={{ color: d.colores.primarioClaro }}>Plato del día</strong>
            <p style={{ color: d.colores.textoSuave, margin: '.25rem 0 0' }}>Texto de ejemplo sobre una tarjeta.</p>
            <p style={{ color: d.colores.peligro, margin: '.25rem 0 0' }}>Mensaje de error</p>
            <p style={{ color: d.colores.exito, margin: 0 }}>Mensaje de éxito</p>
          </div>
          <Preloader diseno={d.precarga} />
        </div>
      </aside>
    </div>}
  </Modal>
}
