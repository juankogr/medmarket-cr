import { useEffect, useState } from "react"
import { subscribeTodasOrdenes } from "../../services/orderService"
import { ESTADO_BADGE } from "../../domain/order"
import { crc, fecha } from "../../lib/format"
import { PageSpinner } from "../../components/PageSpinner"

export const AdminOrdenesPage = () => {
  const [lista, setLista] = useState(null)
  useEffect(() => subscribeTodasOrdenes(setLista, (e) => { console.error(e); setLista([]) }), [])
  if (lista === null) return <PageSpinner />
  return (
    <>
      <h1 className="h2 mb-3">Órdenes (solo lectura)</h1>
      <div className="table-responsive card border-0 shadow-sm">
        <table className="table align-middle mb-0">
          <thead><tr><th>Orden</th><th>Fecha</th><th>Comprador</th><th>Distribuidor</th><th>Tipo</th><th className="text-end">Total</th><th>Estado</th></tr></thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan="7" className="text-center text-body-secondary py-4">Sin órdenes.</td></tr>}
            {lista.map((o) => (
              <tr key={o.id}><td className="fw-semibold">{o.numero_orden}</td><td>{fecha(o.fecha_creacion)}</td><td>{o.nombre_comprador}</td><td>{o.nombre_distribuidor}</td><td>{o.tipo_orden}</td><td className="text-end">{crc(o.total)}</td><td><span className={`badge text-bg-${ESTADO_BADGE[o.estado]}`}>{o.estado}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
