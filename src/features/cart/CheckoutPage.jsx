import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { useCart } from "../../context/CartContext"
import { PROVINCIAS } from "../auth/domain/user"
import { agruparLineas, totalGrupo } from "../../domain/order"
import { crearOrdenes } from "../../services/orderService"
import { LineaDescripcion } from "../../components/LineaDescripcion"
import { PageSpinner } from "../../components/PageSpinner"
import { fechaFinAlquiler } from "../../domain/pricing"
import { crc } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"

const METODOS = ["Pago a la entrega (simulado)", "Transferencia bancaria (simulado)"]

export const CheckoutPage = () => {
  const { user, profile } = useAuth()
  const { lineas, total, invalidas, loading, vaciar } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ direccion_entrega: "", provincia: "", telefono_contacto: profile?.telefono ?? "", metodo_pago: METODOS[0], notas: "" })
  const [errors, setErrors] = useState({})
  const [enviando, setEnviando] = useState(false)

  if (loading) return <PageSpinner />
  if (lineas.length === 0) return <div className="text-center py-5"><p>No hay nada que pagar.</p><Link to="/catalogo" className="btn btn-primary">Ir al catálogo</Link></div>

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function validar() {
    const er = {}
    if (form.direccion_entrega.trim().length < 10) er.direccion_entrega = "Indique la dirección completa (mínimo 10 caracteres)."
    if (!PROVINCIAS.includes(form.provincia)) er.provincia = "Seleccione la provincia."
    if (!/^\d{8}$/.test(form.telefono_contacto.trim())) er.telefono_contacto = "El teléfono debe tener 8 dígitos."
    return er
  }

  async function enviar(e) {
    e.preventDefault()
    const er = validar()
    setErrors(er)
    if (Object.keys(er).length || invalidas > 0) return
    setEnviando(true)
    try {
      const creadas = await crearOrdenes({
        comprador: { uid: user.uid, nombre: `${profile.nombre} ${profile.apellidos}`.trim(), correo: profile.correo },
        lineas: lineas.map(({ id_producto, modo, cantidad, periodo, cantidad_periodos, fecha_inicio }) => ({ id_producto, modo, cantidad, periodo, cantidad_periodos, fecha_inicio })),
        entrega: { ...form, direccion_entrega: form.direccion_entrega.trim(), telefono_contacto: form.telefono_contacto.trim(), notas: form.notas.trim() },
      })
      vaciar()
      showSuccess(creadas.length === 1 ? `Orden ${creadas[0].numero_orden} creada` : `${creadas.length} órdenes creadas`)
      navigate(creadas.length === 1 ? `/ordenes/${creadas[0].id}` : "/ordenes", { replace: true })
    } catch (error) {
      const msg = error?.code === "permission-denied" ? "No se pudo crear la orden: algún producto ya no está disponible o tu cuenta no tiene permiso. Revisa el carrito." : error
      showError(msg, "No fue posible crear la orden.")
    } finally {
      setEnviando(false)
    }
  }

  const grupos = agruparLineas(lineas)

  return (
    <>
      <h1 className="h2 mb-4">Confirmar orden</h1>
      <form className="row g-4" onSubmit={enviar} noValidate>
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm"><div className="card-body d-grid gap-3">
            <h2 className="h5 mb-0">Entrega y contacto</h2>
            <div>
              <label className="form-label" htmlFor="c-dir">Dirección de entrega</label>
              <textarea id="c-dir" rows="2" className={`form-control ${errors.direccion_entrega ? "is-invalid" : ""}`} value={form.direccion_entrega} onChange={set("direccion_entrega")} />
              <div className="invalid-feedback">{errors.direccion_entrega}</div>
            </div>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="c-prov">Provincia</label>
                <select id="c-prov" className={`form-select ${errors.provincia ? "is-invalid" : ""}`} value={form.provincia} onChange={set("provincia")}>
                  <option value="">Seleccione</option>{PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
                </select>
                <div className="invalid-feedback">{errors.provincia}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="c-tel">Teléfono de contacto</label>
                <input id="c-tel" inputMode="numeric" maxLength="8" className={`form-control ${errors.telefono_contacto ? "is-invalid" : ""}`} value={form.telefono_contacto} onChange={set("telefono_contacto")} />
                <div className="invalid-feedback">{errors.telefono_contacto}</div>
              </div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-pago">Método de pago</label>
              <select id="c-pago" className="form-select" value={form.metodo_pago} onChange={set("metodo_pago")}>{METODOS.map((m) => <option key={m}>{m}</option>)}</select>
              <div className="form-text">Prototipo académico: no se realiza ningún cobro.</div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-notas">Notas para el distribuidor (opcional)</label>
              <textarea id="c-notas" rows="2" maxLength="300" className="form-control" value={form.notas} onChange={set("notas")} />
            </div>
          </div></div>
        </div>
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm"><div className="card-body d-grid gap-3">
            <h2 className="h5 mb-0">Resumen</h2>
            {grupos.length > 1 && <div className="small text-body-secondary">Se creará una orden por distribuidor y tipo (compra o alquiler).</div>}
            {grupos.map((g) => (
              <div key={`${g.id_distribuidor}|${g.tipo_orden}`} className="border rounded-3 p-2">
                <div className="small fw-semibold mb-1">{g.nombre_distribuidor} · {g.tipo_orden === "alquiler" ? "Alquiler" : "Compra"}</div>
                {g.lineas.map((l) => (
                  <div key={l.key} className="d-flex justify-content-between small py-1">
                    <span>{l.cantidad} x {l.producto.nombre}<br /><LineaDescripcion linea={l.modo === "alquiler" ? { ...l, alquiler: { ...l, fecha_fin: fechaFinAlquiler(l) } } : l} /></span>
                    <span>{crc(l.subtotal)}</span>
                  </div>
                ))}
                <div className="d-flex justify-content-between fw-semibold border-top pt-1 mt-1"><span>Subtotal</span><span>{crc(totalGrupo(g))}</span></div>
              </div>
            ))}
            <div className="d-flex justify-content-between"><span>Total</span><strong className="fs-4">{crc(total)}</strong></div>
            <button className="btn btn-primary btn-lg" disabled={enviando || invalidas > 0}>{enviando ? "Creando orden..." : "Confirmar orden"}</button>
            <Link to="/carrito" className="btn btn-link">Volver al carrito</Link>
          </div></div>
        </div>
      </form>
    </>
  )
}
