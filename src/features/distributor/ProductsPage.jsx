import { useEffect, useState } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { useCatalog } from "../../context/CatalogContext"
import { cargarProductosDemo, eliminarProducto, subscribeMisProductos } from "../../services/productRepository"
import { crc } from "../../lib/format"
import { confirmDelete, showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"
import { permiteAlquiler, permiteCompra, periodosDisponibles, PERIODOS } from "../../domain/pricing"

const BADGE = { activo: "success", inactivo: "secondary", suspendido: "danger" }

export const ProductsPage = () => {
  const { distribuidor, aprobado } = useOutletContext()
  const { categorias } = useCatalog()
  const [productos, setProductos] = useState(null)
  const [q, setQ] = useState("")

  useEffect(() => subscribeMisProductos(distribuidor.uid, setProductos, (e) => { console.error(e); setProductos([]); showError("No se pudieron cargar tus productos.") }), [distribuidor.uid])

  if (productos === null) return <PageSpinner />
  const lista = productos.filter((p) => `${p.nombre} ${p.marca} ${p.nombre_categoria}`.toLowerCase().includes(q.toLowerCase()))

  async function borrar(p) {
    const r = await confirmDelete(p.nombre)
    if (!r.isConfirmed) return
    try { await eliminarProducto(p.id); showSuccess("Producto eliminado") } catch (e) { showError(e, "No se pudo eliminar.") }
  }

  async function demo() {
    try { await cargarProductosDemo({ distribuidor, categorias }); showSuccess("Productos de ejemplo cargados") } catch (e) { showError(e, "No se pudieron cargar los productos de ejemplo.") }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h2 mb-0">Mis productos</h1>
        <div className="d-flex gap-2">
          <input className="form-control product-search" type="search" placeholder="Buscar..." aria-label="Buscar producto" value={q} onChange={(e) => setQ(e.target.value)} />
          <Link to="/distribuidor/productos/nuevo" className={`btn btn-primary text-nowrap ${aprobado ? "" : "disabled"}`}>Nuevo producto</Link>
        </div>
      </div>
      {lista.length === 0 ? (
        <div className="text-center py-5 border rounded-4 bg-white">
          <p className="text-body-secondary">{productos.length === 0 ? "Aún no has publicado productos." : "Sin resultados."}</p>
          {productos.length === 0 && aprobado && categorias.length > 0 && <button className="btn btn-outline-primary" onClick={demo}>Cargar productos de ejemplo del prototipo</button>}
          {productos.length === 0 && aprobado && categorias.length === 0 && <p className="small">Primero un administrador debe cargar las categorías.</p>}
        </div>
      ) : (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table align-middle mb-0">
            <thead><tr><th>Producto</th><th>Modalidad</th><th className="text-end">Stock</th><th>Precio</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td><div className="fw-semibold">{p.nombre}</div><div className="small text-body-secondary">{p.nombre_categoria}</div></td>
                  <td>{[permiteCompra(p) && "Compra", permiteAlquiler(p) && "Alquiler"].filter(Boolean).join(" y ")}</td>
                  <td className={`text-end ${p.stock <= 5 ? "text-danger fw-semibold" : ""}`}>{p.stock}</td>
                  <td className="small">{permiteCompra(p) && <div>{crc(p.precio_venta)}</div>}{periodosDisponibles(p).map((k) => <div key={k}>{crc(p[PERIODOS[k].campo])} / {PERIODOS[k].unidad}</div>)}</td>
                  <td><span className={`badge text-bg-${BADGE[p.estado]}`}>{p.estado}</span></td>
                  <td className="text-end text-nowrap">
                    <Link to={`/distribuidor/productos/${p.id}/editar`} className="btn btn-outline-primary btn-sm me-1">Editar</Link>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => borrar(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
