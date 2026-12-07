/** Pie de página por defecto; las llaves {…} se reemplazan con los datos de la empresa. */
export const PIE_BASE = '© {anio} {nombre} {eslogan}'
import { FormError } from './errors'

export type FormaLogo = 'circulo' | 'cuadrado' | 'redondeado' | 'sinMarco'
export type TipoPrecarga = 'spinner' | 'puntos' | 'barra' | 'pulso'
export interface Colores { fondo: string; superficie: string; texto: string; textoSuave: string; primario: string; primarioClaro: string; borde: string; peligro: string; exito: string }
export interface EstiloLogo { texto: string; imagen: string; forma: FormaLogo; tamano: number; grosorBorde: number; colorBorde: string; colorTexto: string; colorFondo: string; mostrarNombre: boolean; tipografia: 'display' | 'body' }
export interface DisenoPrecarga { tipo: TipoPrecarga; color: string; colorFondo: string; tamano: number; texto: string; mostrarTexto: boolean }
export type Dispositivo = 'movil' | 'tableta' | 'monitor' | 'grande' | 'tv' | 'ultra'
/** Medidas responsive: todo es opcional y sale de lo parametrizado; sin valor no se aplica ninguna regla. */
export interface Responsive {
  puntos: Partial<Record<Dispositivo, number>>; escalas: Partial<Record<Dispositivo, number>>; anchos: Partial<Record<Dispositivo, number>>
  tactilMinimo?: number; modalPantallaCompleta?: boolean
}
/** Red social que se muestra en el pie de página; el enlace es http(s). */
export interface RedSocial { nombre: string; url: string }
export interface Corporativo {
  id: string; nombre: string; eslogan: string; razonSocial: string; nit: string; telefono: string; correo: string; direccion: string; sitioWeb: string; redes: RedSocial[]; zonaHoraria: string; pie: string
  /** Año que reemplaza a {anio} en el pie; null = automático (año actual en la zona horaria de la empresa). */
  anio: number | null
  colores: Colores; logo: EstiloLogo; precarga: DisenoPrecarga; responsive: Responsive
}

/** Valores iniciales mientras la empresa no haya guardado su identidad: reproducen el diseño actual. */
export const corporativoBase = (): Corporativo => ({
  id: '', nombre: 'Cúrcuma', eslogan: 'Cocina Gourmet', razonSocial: '', nit: '', telefono: '', correo: '', direccion: '', sitioWeb: '', redes: [], zonaHoraria: 'America/Bogota', pie: PIE_BASE, anio: null,
  colores: { fondo: '#161616', superficie: '#202020', texto: '#f4f1ea', textoSuave: '#b8b2a4', primario: '#d9a82e', primarioClaro: '#f0c75e', borde: '#4a3f22', peligro: '#e5645a', exito: '#7fc98a' },
  logo: { texto: 'C', imagen: '', forma: 'circulo', tamano: 38, grosorBorde: 2, colorBorde: '#d9a82e', colorTexto: '#d9a82e', colorFondo: '#161616', mostrarNombre: true, tipografia: 'display' },
  precarga: { tipo: 'spinner', color: '#d9a82e', colorFondo: '#4a3f22', tamano: 24, texto: 'Cargando…', mostrarTexto: true },
  responsive: { puntos: {}, escalas: {}, anchos: {} },
})

/** Une lo guardado con los valores base: así un dato ausente nunca rompe la pantalla. */
export function completarCorporativo(parcial: Partial<Corporativo> | null | undefined): Corporativo {
  const base = corporativoBase()
  if (!parcial) return base
  return { ...base, ...parcial, pie: parcial.pie?.trim() ? parcial.pie : PIE_BASE, anio: parcial.anio ?? null, zonaHoraria: parcial.zonaHoraria || base.zonaHoraria, colores: { ...base.colores, ...parcial.colores }, logo: { ...base.logo, ...parcial.logo }, precarga: { ...base.precarga, ...parcial.precarga },
    responsive: { ...base.responsive, ...parcial.responsive, puntos: { ...base.responsive.puntos, ...parcial.responsive?.puntos }, escalas: { ...base.responsive.escalas, ...parcial.responsive?.escalas }, anchos: { ...base.responsive.anchos, ...parcial.responsive?.anchos } } }
}

const HEX = /^#[0-9a-fA-F]{6}$/
/** Cuerpo para guardar; lanza FormError con un mensaje claro si algo no es válido. */
export function corporativoPayload(c: Corporativo) {
  if (!c.nombre.trim()) throw new FormError('El nombre comercial es obligatorio.')
  const colores = Object.entries({ ...c.colores, ...{ logoBorde: c.logo.colorBorde, logoTexto: c.logo.colorTexto, logoFondo: c.logo.colorFondo, precarga: c.precarga.color, precargaFondo: c.precarga.colorFondo } })
  for (const [nombre, valor] of colores) if (!HEX.test(valor)) throw new FormError(`El color «${nombre}» debe tener formato #RRGGBB.`)
  const orden = (Object.keys(DISPOSITIVOS) as Dispositivo[]).filter(clave => c.responsive.puntos[clave] !== undefined)
  for (let i = 1; i < orden.length; i++) {
    if ((c.responsive.puntos[orden[i]] as number) <= (c.responsive.puntos[orden[i - 1]] as number))
      throw new FormError(`Los puntos de quiebre deben ir de menor a mayor: «${DISPOSITIVOS[orden[i]]}» debe ser mayor que «${DISPOSITIVOS[orden[i - 1]]}».`)
  }
  const redes = c.redes.map(red => ({ nombre: red.nombre.trim(), url: red.url.trim() }))
  for (const red of redes) if (!red.nombre || !/^https?:\/\/\S+$/i.test(red.url)) throw new FormError('Cada red social necesita un nombre y un enlace que empiece por https://')
  const { id, ...resto } = c
  void id
  return { ...resto, redes, nombre: c.nombre.trim(), eslogan: c.eslogan.trim(), logo: { ...c.logo, texto: c.logo.texto.trim().slice(0, 4) }, precarga: { ...c.precarga, texto: c.precarga.texto.trim() } }
}

/** Variables CSS que la hoja de estilos ya usa; cambiar los colores cambia toda la aplicación. */
export const variablesTema = (colores: Colores): Record<string, string> => ({
  '--bg': colores.fondo, '--surface': colores.superficie, '--text': colores.texto, '--muted': colores.textoSuave,
  '--gold': colores.primario, '--gold-soft': colores.primarioClaro, '--line': colores.borde, '--danger': colores.peligro, '--ok': colores.exito,
})

/** Dispositivos en orden de menor a mayor ancho, con su nombre. */
export const DISPOSITIVOS: Record<Dispositivo, string> = { movil: 'Móvil', tableta: 'Tableta', monitor: 'Monitor', grande: 'Monitor grande', tv: 'Televisor', ultra: 'Televisor 4K / ultra' }

const filas = (r: Responsive) => (Object.keys(DISPOSITIVOS) as Dispositivo[]).filter(clave => r.puntos[clave] !== undefined)

/**
 * CSS responsive generado solo con lo parametrizado: no hay medidas por defecto. Cada tramo exige su punto de quiebre;
 * la escala y el ancho máximo se aplican únicamente si fueron definidos. Las reglas de estructura (apilar columnas, tablas
 * con scroll, etc.) también cuelgan de los puntos de «tableta», «móvil», «monitor» y «televisor» definidos.
 */
export function cssResponsive(r: Responsive): string {
  const p = r.puntos
  const reglas: string[] = []
  const declaraciones = (clave: Dispositivo) => [
    r.escalas[clave] !== undefined ? `html { font-size: ${r.escalas[clave]}%; }` : '',
    r.anchos[clave] !== undefined ? `:root .contenido { max-width: ${r.anchos[clave]}rem; }` : '',
  ].filter(Boolean).join(' ')
  const claves = filas(r)
  claves.forEach((clave, i) => {
    const alto = p[clave] as number
    const bajo = i > 0 ? (p[claves[i - 1]] as number) : undefined
    const medida = clave === 'movil' || clave === 'tableta'
      ? `${bajo !== undefined ? `(min-width: ${bajo + 1}px) and ` : ''}(max-width: ${alto}px)` : `(min-width: ${alto}px)`
    const cuerpo = declaraciones(clave)
    if (cuerpo) reglas.push(`@media ${medida} { ${cuerpo} }`)
  })
  if (p.tableta !== undefined) reglas.push(`@media (max-width: ${p.tableta}px) { ${APILADO} }`)
  if (p.movil !== undefined) reglas.push(`@media (max-width: ${p.movil}px) { ${MOVIL}${r.modalPantallaCompleta ? ` ${MODAL_COMPLETO}` : ''} }`)
  if (p.tv !== undefined) reglas.push(`@media (min-width: ${p.tv}px) { ${TELEVISOR} }`)
  if (r.tactilMinimo !== undefined) reglas.push(`@media (pointer: coarse) { :root input, :root select, :root textarea, :root button.primary, :root button.secondary, :root button.danger, :root .tabs button, :root .link-button { min-height: ${r.tactilMinimo}px; } }`)
  return reglas.join('\n')
}
const APILADO = `.panel-grid, .usuarios-grid, .corp-grid { grid-template-columns: minmax(0, 1fr); } .vista-previa { position: static; } .corp-campos { grid-template-columns: minmax(0, 1fr); }
  .site-header { padding: .75rem 1rem; } .site-header nav { width: 100%; overflow-x: auto; gap: 1rem; padding-bottom: .25rem; scrollbar-width: thin; -webkit-overflow-scrolling: touch; }
  .site-header nav a, .link-button { white-space: nowrap; } .tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; -webkit-overflow-scrolling: touch; } .tabs button { white-space: nowrap; flex: none; }
  .tabla { display: block; overflow-x: auto; -webkit-overflow-scrolling: touch; white-space: nowrap; } .tabla td.row-actions { white-space: normal; } .page-head .actions { width: 100%; }`
const MOVIL = `:root .contenido { padding: 1.25rem 1rem 3rem; } .titulo { font-size: clamp(2rem, 11vw, 2.6rem); } .card { padding: 1rem; } .actions, .row-actions { gap: .4rem; }
  .actions > button, .page-head .actions > button { flex: 1 1 auto; } .editor-fila > * { flex-basis: 100%; }
  .modal-head { position: sticky; top: 0; z-index: 2; background: var(--surface); padding: .75rem 1rem; } .modal-head h2 { font-size: 1.3rem; } .modal-body { padding: 1rem; }
  .toasts { left: .75rem; right: .75rem; width: auto; bottom: calc(.75rem + env(safe-area-inset-bottom)); }
  .kds-columnas { grid-template-columns: minmax(0, 1fr) !important; overflow-x: visible; } .kds-cabecera { flex-direction: column; align-items: stretch; }
  .site-footer { padding-bottom: calc(1.5rem + env(safe-area-inset-bottom)); }`
const MODAL_COMPLETO = ':root .modal { width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh; margin: 0; border-radius: 0; border-width: 0; }'
const TELEVISOR = `.kds-ticket h3 { font-size: 1.7rem; } .kds-timer { font-size: 1.5rem; } .kds-items li { font-size: 1.15rem; }
  input:focus-visible, select:focus-visible, textarea:focus-visible, button:focus-visible, a:focus-visible { outline-width: 3px; outline-offset: 3px; }`

/** Qué tramo del responsive se aplica a un ancho de pantalla; `null` si no hay ninguno parametrizado. */
export function dispositivoPara(ancho: number, r: Responsive): { id: Dispositivo; escala?: number } | null {
  const claves = filas(r)
  const hacia_arriba = [...claves].reverse().find(clave => clave !== 'movil' && clave !== 'tableta' && ancho >= (r.puntos[clave] as number))
  if (hacia_arriba) return { id: hacia_arriba, escala: r.escalas[hacia_arriba] }
  const abajo = claves.filter(clave => clave === 'movil' || clave === 'tableta').find(clave => ancho <= (r.puntos[clave] as number))
  return abajo ? { id: abajo, escala: r.escalas[abajo] } : null
}

/** Año actual en la zona horaria de la empresa (automático cuando no se parametriza un año). */
function anioEnZona(zona: string): number {
  try { return Number(new Intl.DateTimeFormat('en', { timeZone: zona, year: 'numeric' }).format(new Date())) } catch { return new Date().getFullYear() }
}

/** Texto del pie de página a partir de los datos de la empresa; las llaves {…} se reemplazan. */
export function textoPie(c: Corporativo, anio = c.anio ?? anioEnZona(c.zonaHoraria)): string {
  const valores: Record<string, string> = { anio: String(anio), nombre: c.nombre, eslogan: c.eslogan, razonSocial: c.razonSocial, nit: c.nit, telefono: c.telefono, correo: c.correo, direccion: c.direccion, sitioWeb: c.sitioWeb }
  return (c.pie.trim() || PIE_BASE).replace(/\{(\w+)\}/g, (_, clave: string) => valores[clave] ?? '').replace(/\s+/g, ' ').trim()
}
export const tituloPagina = (c: Corporativo, vista = ''): string => [vista, c.nombre + (c.eslogan ? ` ${c.eslogan}` : '')].filter(Boolean).join(' · ')
