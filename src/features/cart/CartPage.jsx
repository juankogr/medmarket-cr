import { Link } from "react-router-dom"
import { useCart } from "../../context/CartContext"
import { PageSpinner } from "../../components/PageSpinner"
import { LineaDescripcion } from "../../components/LineaDescripcion"
import { fechaFinAlquiler } from "../../domain/pricing"
import { crc } from "../../lib/format"

export const CartPage = () => {
  const { lineas, total, invalidas, loading, cambiarCantidad, quitar, vaciar } = useCart()
  if (loading) return <PageSpinner />

  if (lineas.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-bag fs-1 text-body-secondary" />
        <h1 className="h4 mt-2">Tu carrito está vacío</h1>
        <Link to="/catalogo" className="btn btn-primary mt-2">Explorar catálogo</Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="h2 mb-4">Carrito</h1>
      <div className="row g-4">
        <div className="col-lg-8 d-grid gap-3 align-content-start">
          {lineas.map((l) => (
            <div key={l.key} className={`card border-0 shadow-sm ${l.error ? "border border-danger" : ""}`}>
              <div className="card-body d-flex gap-3 flex-wrap align-items-center mm-order-line">
                {l.producto?.imagenes?.[0] ? <img src={l.producto.imagenes[0]} alt="" /> : <div className="mm-product-noimg" style={{ width: 56, height: 56, fontSize: "1rem" }}><i className="bi bi-image" /></div>}
                <div className="flex-grow-1">
                  <div className="fw-semibold">{l.producto ? <Link to={`/producto/${l.id_producto}`}>{l.producto.nombre}</Link> : "Producto no disponible"}</div>
                  <LineaDescripcion linea={l.modo === "alquiler" && l.producto ? { ...l, alquiler: { ...l, fecha_fin: l.error ? undefined : fechaFinAlquiler(l) } } : l} />
                  {l.error && <div className="small text-danger" role="alert">{l.error}</div>}
                </div>
                <div style={{ width: 90 }}>
                  <label className="visually-hidden" htmlFor={`q-${l.key}`}>Cantidad</label>
                  <input id={`q-${l.key}`} type="number" min="1" className="form-control form-control-sm" value={l.cantidad} onChange={(e) => cambiarCantidad(l.key, e.target.value)} />
                </div>
                <div className="text-end" style={{ minWidth: 110 }}>
                  <div className="fw-bold">{crc(l.subtotal)}</div>
                  <button className="btn btn-link btn-sm text-danger p-0" onClick={() => quitar(l.key)}>Quitar</button>
                </div>
              </div>
            </div>
          ))}
          <div><button className="btn btn-outline-secondary btn-sm" onClick={vaciar}>Vaciar carrito</button></div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body d-grid gap-3">
              <h2 className="h5 mb-0">Resumen</h2>
              <div className="d-flex justify-content-between"><span>Total</span><strong className="fs-4">{crc(total)}</strong></div>
              {invalidas > 0 && <div className="alert alert-warning small mb-0">Hay {invalidas} {invalidas === 1 ? "línea con problemas" : "líneas con problemas"}. Corrígelas o quítalas para continuar.</div>}
              <Link to="/checkout" className={`btn btn-primary ${invalidas > 0 ? "disabled" : ""}`} aria-disabled={invalidas > 0}>Continuar con la orden</Link>
              <p className="small text-body-secondary mb-0">Prototipo académico: no se procesan pagos reales.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
