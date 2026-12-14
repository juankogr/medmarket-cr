import { useEffect, useState } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { subscribeMisProductos } from "../../services/productRepository"
import { subscribeOrdenesDe } from "../../services/orderService"
import { subscribeConsultas } from "../../services/consultaService"

const Tarjeta = ({ titulo, valor, to }) => (
  <div className="col-sm-6 col-xl-3"><Link to={to} className="card border-0 shadow-sm text-decoration-none mm-card-hover"><div className="card-body">
    <div className="text-body-secondary small">{titulo}</div><div className="fs-2 fw-bold">{valor ?? "-"}</div>
  </div></Link></div>
)

export const DistributorHome = () => {
  const { distribuidor } = useOutletContext()
  const [productos, setProductos] = useState(null)
  const [ordenes, setOrdenes] = useState(null)
  const [consultas, setConsultas] = useState(null)
  const uid = distribuidor.uid

  useEffect(() => {
    const noop = (e) => console.error(e)
    const u1 = subscribeMisProductos(uid, setProductos, noop)
    const u2 = subscribeOrdenesDe("id_distribuidor", uid, setOrdenes, noop)
    const u3 = subscribeConsultas("id_distribuidor", uid, setConsultas, noop)
    return () => { u1(); u2(); u3() }
  }, [uid])

  return (
    <>
      <h1 className="h2 mb-4">Panel de distribuidor</h1>
      <div className="row g-3">
        <Tarjeta titulo="Productos publicados" valor={productos?.filter((p) => p.estado === "activo").length} to="/distribuidor/productos" />
        <Tarjeta titulo="Inventario bajo (5 o menos)" valor={productos?.filter((p) => p.stock <= 5).length} to="/distribuidor/productos" />
        <Tarjeta titulo="Órdenes por atender" valor={ordenes?.filter((o) => ["pendiente", "confirmada", "enviada"].includes(o.estado)).length} to="/distribuidor/ordenes" />
        <Tarjeta titulo="Consultas sin responder" valor={consultas?.filter((c) => !c.respuesta).length} to="/distribuidor/consultas" />
      </div>
    </>
  )
}
