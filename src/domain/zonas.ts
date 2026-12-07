/** Zonas horarias IANA disponibles en el navegador, con su desfase actual respecto a UTC. */
export interface ZonaHoraria { id: string; etiqueta: string }
const ZONA_BASE = 'America/Bogota'
let zonaActual = ZONA_BASE
/** Zona de la empresa (la define la identidad corporativa); la usan las fechas «de hoy» de los formularios. */
export const fijarZonaEmpresa = (zona: string) => { zonaActual = zona || ZONA_BASE }
export const hoyEnZona = (zona = zonaActual) => new Intl.DateTimeFormat('en-CA', { timeZone: zona }).format(new Date())

function desfase(zona: string): string {
  try {
    const partes = new Intl.DateTimeFormat('en', { timeZone: zona, timeZoneName: 'longOffset' }).formatToParts(new Date())
    return (partes.find(parte => parte.type === 'timeZoneName')?.value ?? '').replace('GMT', 'UTC') || 'UTC'
  } catch { return '' }
}
export function listarZonas(): ZonaHoraria[] {
  const nativas = (Intl as unknown as { supportedValuesOf?: (clave: string) => string[] }).supportedValuesOf?.('timeZone') ?? []
  const ids = [...new Set([ZONA_BASE, 'UTC', ...nativas])]
  return ids.map(id => ({ id, etiqueta: `${id.replace(/_/g, ' ')} (${desfase(id)})` }))
}
