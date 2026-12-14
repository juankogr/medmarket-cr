import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { cambiarEstadoProducto } from "../../services/adminService"
import { subscribeTodosProductos } from "../../services/productRepository"
import { crc } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"
import { precioReferencia } from "../../domain/pricing"

const BADGE = { activo: "success", inactivo: "secondary", suspendido: "danger" }

export const AdminProductosPage = () => {
  const [lista, setLista] = useState(null)
  const [q, setQ] = useState("")
  useEffect(() => subscribeTodosProductos((l) => setLista(l.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))), (e) => { console.error(e); setLista([]) }), [])
  if (lista === null) return <PageSpinner />
  const filtrada = lista.filter((p) => `${p.nombre} ${p.nombre_distribuidor}`.toLowerCase().includes(q.toLowerCase()))

  async function cambiar(p, estado) {
    try { await cambiarEstadoProducto(p.id, estado); showSuccess(`Producto ${estado}`) } catch (e) { showError(e) }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h2 mb-0">Productos</h1>
        <input className="form-control product-search" type="search" placeholder="Buscar..." aria-label="Buscar producto" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="table-responsive card border-0 shadow-sm">
        <table className="table align-middle mb-0">
          <thead><tr><th>Producto</th><th>Distribuidor</th><th className="text-end">Stock</th><th className="text-end">Precio ref.</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {filtrada.length === 0 && <tr><td colSpan="6" className="text-center text-body-secondary py-4">No hay productos.</td></tr>}
            {filtrada.map((p) => (
              <tr key={p.id}>
                <td>{p.estado === "activo" ? <Link to={`/producto/${p.id}`}>{p.nombre}</Link> : p.nombre}</td><td className="small">{p.nombre_distribuidor}</td>
                <td className="text-end">{p.stock}</td><td className="text-end">{crc(precioReferencia(p))}</td>
                <td><span className={`badge text-bg-${BADGE[p.estado]}`}>{p.estado}</span></td>
                <td className="text-end">{p.estado === "suspendido"
                  ? <button className="btn btn-outline-success btn-sm" onClick={() => cambiar(p, "activo")}>Reactivar</button>
                  : <button className="btn btn-outline-danger btn-sm" onClick={() => cambiar(p, "suspendido")}>Suspender</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
