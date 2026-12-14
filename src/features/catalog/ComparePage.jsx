import { Link } from "react-router-dom"
import { useCatalog } from "../../context/CatalogContext"
import { useCompare } from "../../context/CompareContext"
import { PageSpinner } from "../../components/PageSpinner"
import { PrecioProducto } from "../../components/PrecioProducto"
import { Stars } from "../../components/Stars"
import { permiteAlquiler, permiteCompra } from "../../domain/pricing"

const FILAS = [
  ["Precio", (p) => <PrecioProducto producto={p} />],
  ["Modalidad", (p) => [permiteCompra(p) && "Compra", permiteAlquiler(p) && "Alquiler"].filter(Boolean).join(" y ")],
  ["Condición", (p) => (p.condicion === "reacondicionado" ? "Reacondicionado" : "Nuevo")],
  ["Categoría", (p) => p.nombre_categoria || "-"],
  ["Proveedor", (p) => p.nombre_distribuidor],
  ["Marca / modelo", (p) => [p.marca, p.modelo].filter(Boolean).join(" ") || "-"],
  ["Disponibilidad", (p) => (p.stock > 0 ? `${p.stock} unidades` : "Agotado")],
  ["Registro sanitario", (p) => p.registro_sanitario || "-"],
  ["Calificación", (p) => (p.rating_cantidad > 0 ? <><Stars value={p.rating_promedio} /> ({p.rating_cantidad})</> : "Sin calificaciones")],
]

export const ComparePage = () => {
  const { porId, loading } = useCatalog()
  const { ids, toggle, limpiar } = useCompare()
  if (loading) return <PageSpinner />
  const lista = ids.map((id) => porId[id]).filter(Boolean)

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Comparar productos</h1>
        {lista.length > 0 && <button className="btn btn-outline-secondary btn-sm" onClick={limpiar}>Limpiar</button>}
      </div>
      {lista.length < 2 ? (
        <div className="text-center py-5">
          <p className="text-body-secondary">Elige al menos 2 productos desde el catálogo con el botón de comparar.</p>
          <Link to="/catalogo" className="btn btn-primary">Ir al catálogo</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle bg-white">
            <thead>
              <tr>
                <th scope="col" className="bg-light" style={{ width: 160 }}><span className="visually-hidden">Característica</span></th>
                {lista.map((p) => (
                  <th scope="col" key={p.id} style={{ minWidth: 200 }}>
                    <Link to={`/producto/${p.id}`}>{p.nombre}</Link>
                    <div><button className="btn btn-link btn-sm p-0 text-danger" onClick={() => toggle(p.id)}>Quitar</button></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FILAS.map(([titulo, fn]) => (
                <tr key={titulo}>
                  <th scope="row" className="bg-light">{titulo}</th>
                  {lista.map((p) => <td key={p.id}>{fn(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
