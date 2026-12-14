import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { subscribeOrdenesDe } from "../../services/orderService"
import { ESTADO_BADGE, ESTADOS_ORDEN } from "../../domain/order"
import { crc, fecha } from "../../lib/format"
import { PageSpinner } from "../../components/PageSpinner"

// vista: "comprador" (Mis órdenes) o "distribuidor" (órdenes recibidas)
export const OrdersPage = ({ vista }) => {
  const { user } = useAuth()
  const [ordenes, setOrdenes] = useState(null)
  const [error, setError] = useState("")
  const [estado, setEstado] = useState("")
  const base = vista === "distribuidor" ? "/distribuidor/ordenes" : "/ordenes"
  const campo = vista === "distribuidor" ? "id_distribuidor" : "id_comprador"

  useEffect(() => subscribeOrdenesDe(campo, user.uid, setOrdenes, (e) => { console.error(e); setError("No se pudieron cargar las órdenes."); setOrdenes([]) }), [campo, user.uid])

  if (ordenes === null) return <PageSpinner />
  const lista = estado ? ordenes.filter((o) => o.estado === estado) : ordenes

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h2 mb-0">{vista === "distribuidor" ? "Órdenes recibidas" : "Mis órdenes"}</h1>
        <select className="form-select w-auto" value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>{ESTADOS_ORDEN.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {lista.length === 0 ? (
        <div className="text-center py-5 text-body-secondary">
          {ordenes.length === 0 ? (vista === "comprador" ? <>Aún no tienes órdenes. <Link to="/catalogo">Explorar catálogo</Link></> : "Aún no has recibido órdenes.") : "No hay órdenes con ese estado."}
        </div>
      ) : (
        <div className="table-responsive card border-0 shadow-sm">
          <table className="table align-middle mb-0">
            <thead><tr><th>Orden</th><th>Fecha</th><th>{vista === "distribuidor" ? "Comprador" : "Distribuidor"}</th><th>Tipo</th><th className="text-end">Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {lista.map((o) => (
                <tr key={o.id}>
                  <td className="fw-semibold">{o.numero_orden}</td>
                  <td>{fecha(o.fecha_creacion)}</td>
                  <td>{vista === "distribuidor" ? o.nombre_comprador : o.nombre_distribuidor}</td>
                  <td>{o.tipo_orden === "alquiler" ? "Alquiler" : "Compra"}</td>
                  <td className="text-end">{crc(o.total)}</td>
                  <td><span className={`badge text-bg-${ESTADO_BADGE[o.estado]}`}>{o.estado}</span></td>
                  <td className="text-end"><Link to={`${base}/${o.id}`} className="btn btn-outline-primary btn-sm">Ver</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
