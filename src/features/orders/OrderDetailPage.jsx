import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Modal } from "react-bootstrap"
import Swal from "sweetalert2"
import { useAuth } from "../../context/AuthContext"
import { cambiarEstadoOrden, registrarDevolucion, subscribeHistorial, subscribeOrden } from "../../services/orderService"
import { crearCalificacion, subscribeCalificacionesComprador } from "../../services/reviewService"
import { ESTADO_BADGE, puedeCancelar, siguienteEstado } from "../../domain/order"
import { crc, fechaHora } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"
import { LineaDescripcion } from "../../components/LineaDescripcion"
import { Stars } from "../../components/Stars"

const ETIQUETA_ACCION = { confirmada: "Confirmar orden", enviada: "Marcar como enviada", entregada: "Marcar como entregada" }

export const OrderDetailPage = ({ vista }) => {
  const { id } = useParams()
  const { user, profile } = useAuth()
  const [orden, setOrden] = useState(undefined)
  const [historial, setHistorial] = useState([])
  const [calificadas, setCalificadas] = useState([])
  const [trabajando, setTrabajando] = useState(false)
  const [calificando, setCalificando] = useState(null)
  const [puntos, setPuntos] = useState(5)
  const [comentario, setComentario] = useState("")
  const volver = vista === "distribuidor" ? "/distribuidor/ordenes" : "/ordenes"

  useEffect(() => subscribeOrden(id, setOrden, (e) => { console.error(e); setOrden(null) }), [id])
  useEffect(() => subscribeHistorial(id, setHistorial, (e) => console.error(e)), [id])
  useEffect(() => (vista === "comprador" ? subscribeCalificacionesComprador(user.uid, (l) => setCalificadas(l.map((c) => c.id)), (e) => console.error(e)) : undefined), [vista, user.uid])

  if (orden === undefined) return <PageSpinner />
  if (orden === null) return <div className="text-center py-5"><p>No se encontró la orden o no tienes acceso.</p><Link to={volver} className="btn btn-primary">Volver</Link></div>

  async function ejecutar(fn, mensaje) {
    setTrabajando(true)
    try { await fn(); showSuccess(mensaje) } catch (error) { showError(error) } finally { setTrabajando(false) }
  }

  async function cambiar(nuevoEstado) {
    let comentarioTxt = ""
    if (nuevoEstado === "cancelada") {
      const r = await Swal.fire({ icon: "warning", title: "¿Cancelar la orden?", text: "Se devolverá el stock y se liberarán las fechas de alquiler.", input: "text", inputPlaceholder: "Motivo (opcional)", showCancelButton: true, confirmButtonText: "Sí, cancelar", cancelButtonText: "Volver", confirmButtonColor: "#dc3545", reverseButtons: true })
      if (!r.isConfirmed) return
      comentarioTxt = r.value ?? ""
    }
    ejecutar(() => cambiarEstadoOrden({ ordenId: orden.id, nuevoEstado, comentario: comentarioTxt, usuario: { uid: user.uid } }), `Orden ${nuevoEstado}`)
  }

  async function enviarCalificacion(e) {
    e.preventDefault()
    setTrabajando(true)
    try {
      await crearCalificacion({ orden, idProducto: calificando.id_producto, comprador: { uid: user.uid, nombre: `${profile.nombre} ${profile.apellidos}`.trim() }, puntuacion: puntos, comentario })
      showSuccess("Gracias por tu calificación")
      setCalificando(null); setComentario(""); setPuntos(5)
    } catch (error) { showError(error) } finally { setTrabajando(false) }
  }

  const siguiente = siguienteEstado(orden.estado)

  return (
    <>
      <Link to={volver} className="small">← Volver a órdenes</Link>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 my-3">
        <h1 className="h3 mb-0">Orden {orden.numero_orden} <span className={`badge text-bg-${ESTADO_BADGE[orden.estado]} fs-6 align-middle`}>{orden.estado}</span></h1>
        {vista === "distribuidor" && (
          <div className="d-flex gap-2">
            {siguiente && <button className="btn btn-primary" disabled={trabajando} onClick={() => cambiar(siguiente)}>{ETIQUETA_ACCION[siguiente]}</button>}
            {puedeCancelar(orden.estado) && <button className="btn btn-outline-danger" disabled={trabajando} onClick={() => cambiar("cancelada")}>Cancelar orden</button>}
          </div>
        )}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm"><div className="card-body">
            <h2 className="h5">Productos</h2>
            {orden.detalle.map((l, i) => (
              <div key={`${l.id_producto}-${i}`} className="d-flex gap-3 py-3 border-bottom align-items-center flex-wrap mm-order-line">
                {l.imagen ? <img src={l.imagen} alt="" /> : <div className="mm-product-noimg" style={{ width: 56, height: 56, fontSize: "1rem" }}><i className="bi bi-image" /></div>}
                <div className="flex-grow-1">
                  <div className="fw-semibold">{l.nombre_producto}</div>
                  <div className="small text-body-secondary">{l.cantidad} x {crc(l.precio_unitario)}</div>
                  <LineaDescripcion linea={l} />
                  {l.alquiler && <div className="small">Estado del alquiler: <span className={`badge text-bg-${ESTADO_BADGE[l.alquiler.estado]}`}>{l.alquiler.estado}</span></div>}
                </div>
                <div className="text-end">
                  <div className="fw-bold">{crc(l.subtotal)}</div>
                  {vista === "distribuidor" && orden.estado === "entregada" && l.alquiler?.estado === "activo" && (
                    <button className="btn btn-outline-primary btn-sm mt-1" disabled={trabajando} onClick={() => ejecutar(() => registrarDevolucion({ ordenId: orden.id, indice: i, usuario: { uid: user.uid } }), "Devolución registrada")}>Registrar devolución</button>
                  )}
                  {vista === "comprador" && orden.estado === "entregada" && (
                    calificadas.includes(`${orden.id}_${l.id_producto}`)
                      ? <div className="small text-success mt-1"><i className="bi bi-check2" /> Calificado</div>
                      : <button className="btn btn-outline-primary btn-sm mt-1" onClick={() => setCalificando(l)}>Calificar</button>
                  )}
                </div>
              </div>
            ))}
            <div className="d-flex justify-content-between pt-3"><span>Total</span><strong className="fs-5">{crc(orden.total)}</strong></div>
          </div></div>
        </div>
        <div className="col-lg-4 d-grid gap-3 align-content-start">
          <div className="card border-0 shadow-sm"><div className="card-body">
            <h2 className="h6">Datos de la orden</h2>
            <dl className="small mb-0">
              <dt>Tipo</dt><dd>{orden.tipo_orden === "alquiler" ? "Alquiler" : "Compra"}</dd>
              <dt>{vista === "distribuidor" ? "Comprador" : "Distribuidor"}</dt><dd>{vista === "distribuidor" ? `${orden.nombre_comprador} (${orden.correo_comprador})` : orden.nombre_distribuidor}</dd>
              <dt>Entrega</dt><dd>{orden.direccion_entrega}, {orden.provincia}</dd>
              <dt>Teléfono</dt><dd>{orden.telefono_contacto}</dd>
              <dt>Pago</dt><dd>{orden.metodo_pago}</dd>
              {orden.notas && <><dt>Notas</dt><dd>{orden.notas}</dd></>}
              <dt>Creada</dt><dd className="mb-0">{fechaHora(orden.fecha_creacion)}</dd>
            </dl>
          </div></div>
          <div className="card border-0 shadow-sm"><div className="card-body">
            <h2 className="h6">Seguimiento</h2>
            <ul className="list-unstyled small mb-0">
              {historial.map((h) => <li key={h.id} className="mb-2"><span className={`badge text-bg-${ESTADO_BADGE[h.estado]} me-1`}>{h.estado}</span>{h.comentario}<div className="text-body-secondary">{fechaHora(h.fecha)}</div></li>)}
            </ul>
          </div></div>
        </div>
      </div>

      <Modal show={Boolean(calificando)} onHide={() => setCalificando(null)} centered>
        <form onSubmit={enviarCalificacion}>
          <Modal.Header closeButton><Modal.Title as="h2" className="h5">Calificar {calificando?.nombre_producto}</Modal.Title></Modal.Header>
          <Modal.Body className="d-grid gap-3">
            <Stars value={puntos} onChange={setPuntos} />
            <div>
              <label className="form-label" htmlFor="r-com">Comentario (opcional)</label>
              <textarea id="r-com" className="form-control" rows="3" maxLength="500" value={comentario} onChange={(e) => setComentario(e.target.value)} />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setCalificando(null)}>Cancelar</button>
            <button className="btn btn-primary" disabled={trabajando}>Enviar calificación</button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}
