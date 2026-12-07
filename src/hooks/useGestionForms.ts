import { useState } from 'react'
import { useEntityForm } from './useEntityForm'
import { useCrud } from './useCrud'
import { useRecetasProducto } from './useRecetasProducto'
import { useInsumos } from './useInsumos'
import { useNotifier } from './useToasts'
import { useToggle } from './useToggle'
import { modalidadPayload, modalidadToDraft, modalidadVacia, agregarOpcion, categoriaPayload, categoriaToDraft, categoriaVacia, editarOpcion, menuPayload, menuToDraft, menuVacio,
  productoPayload, productoToDraft, productoVacio, quitarOpcion, rutaPayload, rutaToDraft, rutaVacia } from '../domain/forms'
import { rolCorporativoPayload, rolCorporativoToDraft, rolCorporativoVacio } from '../domain/forms'
import { alternarTipoAcceso, codigosFaltantes, createdId, nombresTipos, nombreSugerido, tipoAccesoPayload, tipoAccesoVacio } from '../domain/forms'
import type { OpcionDraft, TipoAccesoDraft } from '../domain/forms'
import { useInventarioCrud } from './useInventarioCrud'
import { excesoDePorcion } from '../domain/inventario'
import type { Insumo, Receta, UnidadMedida } from '../domain/inventario'
import { ingredientesDeReceta } from '../domain/disponibilidad'
import { errorMessage, FormError } from '../domain/errors'
import { alcanceMenu, isScreenId, screenIds } from '../domain/routes'

export const useRolCorporativoForm = (token: string) => useEntityForm({
  entity: 'rolescorporativos', token, blank: rolCorporativoVacio, toDraft: rolCorporativoToDraft, toPayload: rolCorporativoPayload, label: row => row.nombre,
})
export const useCategoriaForm = (token: string) => useEntityForm({
  entity: 'categorias', token, blank: categoriaVacia, toDraft: categoriaToDraft, toPayload: categoriaPayload, label: row => row.nombre,
})
export const useModalidadForm = (token: string) => useEntityForm({
  entity: 'modalidades', token, blank: modalidadVacia, toDraft: modalidadToDraft, toPayload: modalidadPayload, label: row => row.titulo,
})
export function useProductoForm(token: string) {
  const categorias = useCrud('categorias', token)
  const inventario = useRecetasProducto(token)
  const form = useEntityForm({
    entity: 'productos', token, blank: productoVacio, toDraft: productoToDraft, label: row => row.nombre,
    // Un adicional que sea mezcla no puede pasar de una porción.
    toPayload: draft => {
      const exceso = excesoDePorcion(draft.adicionales, inventario.insumos, inventario.unidades)
      if (exceso) throw new FormError(exceso)
      return productoPayload(draft)
    },
  })
  return {
    ...form,
    inventario,
    error: form.error || categorias.error,
    opcionesCategoria: categorias.rows.filter(row => row.estado || row.id === form.draft.idCategoria),
    nombreCategoria: (id: string) => categorias.rows.find(row => row.id === id)?.nombre ?? '—',
  }
}
export function useMenuForm(token: string) {
  const productos = useCrud('productos', token)
  // Los acompañamientos salen de los insumos de la receta del producto (si no hay permiso de inventario, la lista queda vacía).
  const recetas = useInventarioCrud<Receta>('recetas', token).rows
  const catalogo = useInsumos(token)
  const insumos = catalogo.rows
  const mezclas = catalogo.mezclas.rows
  const unidades = useInventarioCrud<UnidadMedida>('unidadesmedida', token)
  const recetaDe = (idProducto: string) => {
    const idReceta = productos.rows.find(row => row.id === idProducto)?.idReceta
    return recetas.find(row => row.id === idReceta)
  }
  const form = useEntityForm({ entity: 'menus', token, blank: menuVacio, toDraft: menuToDraft, toPayload: menuPayload, label: row => `menú del ${row.fecha}` })
  return {
    ...form,
    productos: productos.rows.filter(row => row.estado),
    insumos, unidades: unidades.rows,
    error: form.error || catalogo.error || catalogo.mezclas.error || unidades.error,
    /** Insumos activos de la receta del producto, candidatos a acompañamiento. */
    insumosDeReceta: (idProducto: string) => ingredientesDeReceta(recetaDe(idProducto) ?? { items: [] }, mezclas).map(item => insumos.find(row => row.id === item.idInsumo)).filter((row): row is Insumo => Boolean(row)),
    addOpcion: () => form.setDraft(agregarOpcion),
    removeOpcion: (index: number) => form.setDraft(current => quitarOpcion(current, index)),
    setOpcion: (index: number, patch: Partial<OpcionDraft>) => form.setDraft(current => editarOpcion(current, index, patch)),
  }
}

export function useRutaForm(token: string, go: (path: string, vistaPrevia?: boolean) => void, openTab: (path: string) => void) {
  const notifier = useNotifier()
  const tipos = useCrud('tiposacceso', token)
  const form = useEntityForm({ entity: 'rutasseguridad', token, blank: rutaVacia, toDraft: rutaToDraft, toPayload: rutaPayload, label: row => row.path })
  const [creando, setCreando] = useState(false)
  const [tipoDraft, setTipoDraft] = useState<TipoAccesoDraft>(tipoAccesoVacio)
  const faltantes = codigosFaltantes(tipos.rows)
  async function crearTipo() {
    let payload
    try { payload = tipoAccesoPayload(tipoDraft) } catch (cause) { tipos.setError(errorMessage(cause)); return }
    const result = await tipos.create(payload)
    if (!result) return
    const id = createdId(result.value)
    if (id) form.setDraft(current => ({ ...current, idTiposAcceso: [...current.idTiposAcceso, id] }))
    setTipoDraft(tipoAccesoVacio()); setCreando(false)
  }
  return {
    ...form,
    /** Abre la pantalla de la ruta; una ruta inactiva no existe en el menú, así que se avisa. */
    visualizar: (row: { path: string; estado: boolean }, nuevaPestana: boolean) => { if (row.estado) { if (nuevaPestana) openTab(row.path); else go(row.path, true) } else notifier.show('info', 'Activa la ruta para poder visualizarla.') },
    error: form.error || tipos.error,
    tipos: tipos.rows.filter(row => row.estado),
    componentes: { existentes: screenIds, pendientes: [...new Set(form.rows.map(row => row.componente))].filter(nombre => !isScreenId(nombre)) },
    nombresTipos: (ids: string[]) => nombresTipos(ids, tipos.rows),
    /** Alcance en el navbar de unos tipos de acceso (ids) y la opción de mostrar en el menú. */
    alcance: (ids: string[], mostrarEnMenu: boolean) => alcanceMenu(ids.flatMap(id => tipos.rows.filter(tipo => tipo.id === id).map(tipo => tipo.codigo)), mostrarEnMenu),
    ayuda: useToggle(),
    toggleTipo: (id: string) => form.setDraft(current => alternarTipoAcceso(current, id)),
    nuevoTipo: {
      abierto: creando, draft: tipoDraft, faltantes, crear: crearTipo,
      alternar: () => setCreando(value => !value),
      elegirCodigo: (codigo: string) => setTipoDraft({ codigo, nombre: nombreSugerido(codigo) }),
      setNombre: (nombre: string) => setTipoDraft(current => ({ ...current, nombre })),
    },
  }
}
