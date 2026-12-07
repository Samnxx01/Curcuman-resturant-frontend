import type { Estacion } from './estaciones'

/** Borrador editable de una estación: el responsable vacío significa "sin responsable". */
/** `reglas` null = aún sin elegir (estación antigua o nueva): se muestran las del catálogo según sus banderas o su marca «por defecto». */
export type BorradorEstacion = Omit<Estacion, 'id' | 'responsable' | 'reglas'> & { id: string | null; responsable: string; reglas: string[] | null }
export const estacionVacia = (idSucursal: string): BorradorEstacion => ({
  id: null, reglas: null, nombre: '', descripcion: '', idSucursal, orden: 0, responsable: '', personalAutorizado: [], horarios: [], capacidadMaxima: 0, categorias: [], productos: [],
  alcanceItems: 'asignado', estadosPermitidos: [], tiempoMaximoSeg: 0, dependencias: [], ejecucion: 'paralela', transicion: 'manual',
  reglasAprobacion: { requiere: false, rolesAprobadores: [], minAprobadores: 1 }, motivosRechazo: [], alertas: [], requiereFoto: false, dispositivos: [], camaras: [],
  obligatoria: true, esDespacho: false, estado: true,
  pantalla: { agruparProductos: true, advertenciaPct: 70, criticoPct: 100, colorNormal: '#16a34a', colorAdvertencia: '#f59e0b', colorCritico: '#dc2626', sonidoActivo: true, frecuenciaHz: 880, duracionMs: 300, volumen: 0.4, columnas: 0 },
})
export const aBorrador = (estacion: Estacion): BorradorEstacion => ({ ...estacion, responsable: estacion.responsable ?? '', reglas: estacion.reglas?.length ? estacion.reglas : null })
