import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useCatalog } from "../../context/CatalogContext"
import { FILTROS_VACIOS, ORDENES, filtrar, filtrosActivos, filtrosDesdeParams, ordenar, paginar, paramsDesdeFiltros } from "../../domain/catalog"
import { ProductCard } from "../../components/ProductCard"
import { PageSpinner } from "../../components/PageSpinner"

const PRECIOS = [["", "Cualquier precio"], ["50000", "Hasta ₡50.000"], ["200000", "Hasta ₡200.000"], ["500000", "Hasta ₡500.000"]]

export const CatalogPage = ({ modalidadFija = "" }) => {
  const [sp, setSp] = useSearchParams()
  const [verFiltros, setVerFiltros] = useState(false)
  const { productos, categorias, proveedores, loading, error } = useCatalog()
  const f = filtrosDesdeParams(sp)
  if (modalidadFija) f.modalidad = modalidadFija

  const resultado = useMemo(() => paginar(ordenar(filtrar(productos, f), f), f.pagina), [productos, f.q, f.modalidad, f.categoria, f.condicion, f.proveedor, f.precio_max, f.disponibles, f.orden, f.pagina]) // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = (cambios) => {
    const nuevo = { ...f, pagina: 1, ...cambios }
    if (modalidadFija) nuevo.modalidad = ""
    setSp(paramsDesdeFiltros(nuevo), { replace: true })
  }
  const irPagina = (n) => setSp(paramsDesdeFiltros({ ...f, modalidad: modalidadFija ? "" : f.modalidad, pagina: n }))
  const limpiar = () => setSp({}, { replace: true })

  const titulo = modalidadFija === "alquiler" ? "Alquiler de equipos" : "Catálogo de productos"

  return (
    <div className="container py-4">
      <p className="mm-eyebrow mb-1">Explora y compara</p>
      <h1 className="h2 fw-bold">{titulo}</h1>
      <p className="text-body-secondary">Precios y disponibilidad según lo publicado por los distribuidores.</p>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <aside className="col-lg-3">
        <button type="button" className="btn btn-outline-primary w-100 d-lg-none" onClick={() => setVerFiltros(!verFiltros)} aria-expanded={verFiltros}>
          <i className="bi bi-funnel me-2" />Filtros{filtrosActivos(f) > 0 ? ` (${filtrosActivos(f)})` : ""}
        </button>
          <form className={`card border-0 shadow-sm mt-2 mt-lg-0 ${verFiltros ? "" : "d-none"} d-lg-block`} onSubmit={(e) => e.preventDefault()} aria-label="Filtros">
            <div className="card-body d-grid gap-3">
              <h2 className="h6 mb-0">Filtrar catálogo</h2>
              <div>
                <label className="form-label small" htmlFor="f-q">Buscar</label>
                <input id="f-q" className="form-control" type="search" value={f.q} onChange={(e) => cambiar({ q: e.target.value })} placeholder="Nombre, marca, modelo" />
              </div>
              {!modalidadFija && (
                <div>
                  <label className="form-label small" htmlFor="f-mod">Modalidad</label>
                  <select id="f-mod" className="form-select" value={f.modalidad} onChange={(e) => cambiar({ modalidad: e.target.value })}>
                    <option value="">Todas</option><option value="compra">Compra</option><option value="alquiler">Alquiler</option>
                  </select>
                </div>
              )}
              <div>
                <label className="form-label small" htmlFor="f-cat">Categoría</label>
                <select id="f-cat" className="form-select" value={f.categoria} onChange={(e) => cambiar({ categoria: e.target.value })}>
                  <option value="">Todas</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small" htmlFor="f-cond">Condición</label>
                <select id="f-cond" className="form-select" value={f.condicion} onChange={(e) => cambiar({ condicion: e.target.value })}>
                  <option value="">Todas</option><option value="nuevo">Nuevo</option><option value="reacondicionado">Reacondicionado</option>
                </select>
              </div>
              <div>
                <label className="form-label small" htmlFor="f-prov">Proveedor</label>
                <select id="f-prov" className="form-select" value={f.proveedor} onChange={(e) => cambiar({ proveedor: e.target.value })}>
                  <option value="">Todos</option>
                  {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small" htmlFor="f-precio">{(f.modalidad === "alquiler" ? "Precio por día" : "Precio")}</label>
                <select id="f-precio" className="form-select" value={f.precio_max} onChange={(e) => cambiar({ precio_max: e.target.value })}>
                  {PRECIOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </div>
              <div className="form-check">
                <input id="f-disp" className="form-check-input" type="checkbox" checked={Boolean(f.disponibles)} onChange={(e) => cambiar({ disponibles: e.target.checked ? "1" : "" })} />
                <label className="form-check-label" htmlFor="f-disp">Solo disponibles</label>
              </div>
              <button type="button" className="btn btn-outline-secondary" onClick={limpiar} disabled={filtrosActivos(f) === 0 && f.orden === FILTROS_VACIOS.orden}>Limpiar filtros</button>
            </div>
          </form>
        </aside>

        <section className="col-lg-9" aria-live="polite">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <span className="text-body-secondary">{loading ? "Cargando..." : `${resultado.total} ${resultado.total === 1 ? "producto" : "productos"}`}</span>
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="f-orden" className="small text-body-secondary mb-0">Ordenar por</label>
              <select id="f-orden" className="form-select form-select-sm w-auto" value={f.orden} onChange={(e) => cambiar({ orden: e.target.value })}>
                {Object.entries(ORDENES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>

          {loading ? <PageSpinner /> : resultado.total === 0 ? (
            <div className="text-center py-5 border rounded-4 bg-white">
              <h2 className="h5">No encontramos coincidencias</h2>
              <p className="text-body-secondary">Prueba otro término o modifica los filtros.</p>
              <button className="btn btn-primary" onClick={limpiar}>Ver todos los productos</button>
              {productos.length === 0 && <p className="small text-body-secondary mt-3 mb-0">El catálogo está vacío: un distribuidor aprobado debe publicar productos. <Link to="/">Volver al inicio</Link></p>}
            </div>
          ) : (
            <>
              <div className="row g-4">
                {resultado.items.map((p) => <div className="col-md-6 col-xl-4" key={p.id}><ProductCard producto={p} /></div>)}
              </div>
              {resultado.paginas > 1 && (
                <nav className="mt-4" aria-label="Paginación">
                  <ul className="pagination justify-content-center">
                    <li className={`page-item ${resultado.pagina === 1 ? "disabled" : ""}`}><button className="page-link" onClick={() => irPagina(resultado.pagina - 1)}>Anterior</button></li>
                    {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
                      <li key={n} className={`page-item ${n === resultado.pagina ? "active" : ""}`}><button className="page-link" onClick={() => irPagina(n)}>{n}</button></li>
                    ))}
                    <li className={`page-item ${resultado.pagina === resultado.paginas ? "disabled" : ""}`}><button className="page-link" onClick={() => irPagina(resultado.pagina + 1)}>Siguiente</button></li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
