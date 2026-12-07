interface Props { pagina: number; paginas: number; total: number; desde: number; hasta: number; anterior: () => void; siguiente: () => void }
/** Controles de paginación; no se muestran si todo cabe en una página. */
export function Paginador({ pagina, paginas, total, desde, hasta, anterior, siguiente }: Props) {
  if (paginas <= 1) return null
  return <nav className="paginador" aria-label="Paginación">
    <span>{desde}–{hasta} de {total}</span>
    <button type="button" className="secondary" onClick={anterior} disabled={pagina <= 1}>Anterior</button>
    <span>Página {pagina} de {paginas}</span>
    <button type="button" className="secondary" onClick={siguiente} disabled={pagina >= paginas}>Siguiente</button>
  </nav>
}
