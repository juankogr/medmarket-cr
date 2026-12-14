import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { useCart } from "../../context/CartContext"
import { useCatalog } from "../../context/CatalogContext"
import { useCompare } from "../../context/CompareContext"
import { useFavorites } from "../../context/FavoritesContext"
import { addDaysKey, formatKey, isValidKey, todayKey } from "../../domain/dates"
import { MAX_PERIODOS, PERIODOS, diasDeAlquiler, fechaFinAlquiler, periodosDisponibles, permiteAlquiler, permiteCompra, subtotalLinea, validarLinea, MAX_DIAS_ALQUILER } from "../../domain/pricing"
import { crc, fecha } from "../../lib/format"
import { showError, toast } from "../../lib/alert"
import { getOcupacion } from "../../services/catalogService"
import { crearConsulta } from "../../services/consultaService"
import { subscribeCalificacionesProducto } from "../../services/reviewService"
import { PageSpinner } from "../../components/PageSpinner"
import { PrecioProducto } from "../../components/PrecioProducto"
import { Stars } from "../../components/Stars"

const BuyBox = ({ p }) => {
  const { agregar } = useCart()
  const { rol } = useAuth()
  const navigate = useNavigate()
  const opcionCompra = permiteCompra(p)
  const opcionAlquiler = permiteAlquiler(p)
  const [modo, setModo] = useState(opcionCompra ? "compra" : "alquiler")
  const [cantidad, setCantidad] = useState(1)
  const periodos = periodosDisponibles(p)
  const [periodo, setPeriodo] = useState(periodos[0] ?? "dia")
  const [nPeriodos, setNPeriodos] = useState(1)
  const [inicio, setInicio] = useState(addDaysKey(todayKey(), 1))
  const [ocup, setOcup] = useState({ key: "", data: {}, error: "" })

  const item = modo === "compra"
    ? { id_producto: p.id, modo, cantidad }
    : { id_producto: p.id, modo, cantidad, periodo, cantidad_periodos: nPeriodos, fecha_inicio: inicio }
  const error = validarLinea(p, item)
  const dias = modo === "alquiler" ? diasDeAlquiler(periodo, nPeriodos) : 0
  const rangoValido = modo === "alquiler" && isValidKey(inicio) && dias > 0 && dias <= MAX_DIAS_ALQUILER
  const rangoKey = rangoValido ? `${p.id}|${inicio}|${dias}` : ""

  useEffect(() => {
    if (!rangoKey) return undefined
    let cancelado = false
    getOcupacion(p.id, inicio, addDaysKey(inicio, dias - 1))
      .then((data) => { if (!cancelado) setOcup({ key: rangoKey, data, error: "" }) })
      .catch(() => { if (!cancelado) setOcup({ key: rangoKey, data: {}, error: "No se pudo consultar la disponibilidad." }) })
    return () => { cancelado = true }
  }, [rangoKey, p.id, inicio, dias])

  const cargada = ocup.key === rangoKey
  const maxOcupadas = cargada ? Math.max(0, ...Object.values(ocup.data)) : 0
  const libres = p.stock - maxOcupadas
  const sinDisponibilidad = modo === "alquiler" && cargada && cantidad > libres

  const esComprador = !rol || rol === "comprador"
  const subtotal = error ? 0 : subtotalLinea(p, item)

  function agregarAlCarrito(irAlCarrito) {
    agregar(item)
    if (irAlCarrito) navigate("/carrito")
    else toast.fire({ icon: "success", title: "Agregado al carrito" })
  }

  if (!opcionCompra && !opcionAlquiler) return <div className="alert alert-warning mb-0">Este producto no tiene precios publicados.</div>

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body d-grid gap-3">
        {opcionCompra && opcionAlquiler && (
          <div className="btn-group" role="group" aria-label="Modalidad">
            <button type="button" className={`btn ${modo === "compra" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setModo("compra")}>Comprar</button>
            <button type="button" className={`btn ${modo === "alquiler" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setModo("alquiler")}>Alquilar</button>
          </div>
        )}

        {modo === "alquiler" && (
          <>
            <div>
              <label className="form-label small" htmlFor="b-periodo">Período</label>
              <select id="b-periodo" className="form-select" value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                {periodos.map((k) => <option key={k} value={k}>{PERIODOS[k].label} ({crc(p[PERIODOS[k].campo])})</option>)}
              </select>
            </div>
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label small" htmlFor="b-np">Cantidad de {PERIODOS[periodo].unidades}</label>
                <input id="b-np" type="number" className="form-control" min="1" max={MAX_PERIODOS} value={nPeriodos} onChange={(e) => setNPeriodos(Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
              </div>
              <div className="col-6">
                <label className="form-label small" htmlFor="b-ini">Fecha de inicio</label>
                <input id="b-ini" type="date" className="form-control" min={todayKey()} value={inicio} onChange={(e) => setInicio(e.target.value)} />
              </div>
            </div>
            {isValidKey(inicio) && dias > 0 && dias <= MAX_DIAS_ALQUILER && (
              <div className="small text-body-secondary">
                {dias} {dias === 1 ? "día" : "días"}: del {formatKey(inicio)} al {formatKey(fechaFinAlquiler(item))}.
                {cargada && (libres > 0 ? <span className="text-success"> {libres} {libres === 1 ? "unidad libre" : "unidades libres"} en esas fechas.</span> : <span className="text-danger"> Sin unidades libres en esas fechas.</span>)}
                {ocup.error && cargada && <span className="text-danger"> {ocup.error}</span>}
              </div>
            )}
          </>
        )}

        <div>
          <label className="form-label small" htmlFor="b-cant">Cantidad de unidades</label>
          <input id="b-cant" type="number" className="form-control" min="1" max={p.stock} value={cantidad} onChange={(e) => setCantidad(Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
        </div>

        <div className="d-flex justify-content-between align-items-center border-top pt-3">
          <span className="text-body-secondary">Total</span>
          <strong className="fs-4">{crc(subtotal)}</strong>
        </div>
        {(error || sinDisponibilidad) && <div className="small text-danger" role="alert">{error || "No hay unidades suficientes en esas fechas."}</div>}

        {esComprador ? (
          <div className="d-grid gap-2">
            <button className="btn btn-primary" disabled={Boolean(error) || sinDisponibilidad} onClick={() => agregarAlCarrito(true)}>
              {modo === "compra" ? "Comprar ahora" : "Reservar alquiler"}
            </button>
            <button className="btn btn-outline-primary" disabled={Boolean(error) || sinDisponibilidad} onClick={() => agregarAlCarrito(false)}>
              <i className="bi bi-bag-plus me-1" />Agregar al carrito
            </button>
          </div>
        ) : (
          <div className="alert alert-info small mb-0">Las compras y alquileres se hacen con una cuenta de comprador.</div>
        )}
      </div>
    </div>
  )
}

const ConsultaForm = ({ p }) => {
  const { user, profile, rol } = useAuth()
  const [texto, setTexto] = useState("")
  const [enviando, setEnviando] = useState(false)

  if (!user) return <p className="mb-0"><Link to="/ingresar" state={{ from: { pathname: `/producto/${p.id}` } }}>Inicia sesión</Link> para hacerle una consulta al distribuidor.</p>
  if (rol !== "comprador") return <p className="text-body-secondary mb-0">Solo los compradores pueden enviar consultas.</p>

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    try {
      await crearConsulta({ producto: p, comprador: { uid: user.uid, nombre: `${profile.nombre} ${profile.apellidos}`.trim() }, pregunta: texto })
      setTexto("")
      toast.fire({ icon: "success", title: "Consulta enviada. La verás en Mis consultas." })
    } catch (error) {
      showError(error, "No se pudo enviar la consulta.")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="d-grid gap-2">
      <label className="form-label mb-0" htmlFor="consulta">Pregunta al distribuidor</label>
      <textarea id="consulta" className="form-control" rows="3" maxLength="500" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej.: ¿Incluye garantía o entrega a domicilio?" />
      <div><button className="btn btn-outline-primary" disabled={enviando || texto.trim().length < 5}>{enviando ? "Enviando..." : "Enviar consulta"}</button></div>
    </form>
  )
}

export const ProductDetailPage = () => {
  const { id } = useParams()
  const { porId, loading } = useCatalog()
  const { esFavorito, toggle } = useFavorites()
  const { enComparador, toggle: toggleComparar } = useCompare()
  const [foto, setFoto] = useState(0)
  const [resenas, setResenas] = useState([])
  const p = porId[id]

  useEffect(() => subscribeCalificacionesProducto(id, setResenas, (e) => console.error(e)), [id])

  if (loading) return <PageSpinner />
  if (!p) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h3">Producto no disponible</h1>
        <p className="text-body-secondary">Puede que ya no esté publicado.</p>
        <Link to="/catalogo" className="btn btn-primary">Volver al catálogo</Link>
      </div>
    )
  }

  const imgs = p.imagenes ?? []
  const specs = [
    ["Marca", p.marca], ["Modelo", p.modelo], ["Categoría", p.nombre_categoria],
    ["Condición", p.condicion === "reacondicionado" ? "Reacondicionado" : "Nuevo"],
    ["Registro sanitario", p.registro_sanitario], ["Proveedor", p.nombre_distribuidor],
  ].filter(([, v]) => v)

  return (
    <div className="container py-4">
      <nav aria-label="Ruta" className="small mb-3">
        <Link to="/catalogo">Catálogo</Link> / {p.nombre_categoria && <><Link to={`/catalogo?categoria=${p.id_categoria}`}>{p.nombre_categoria}</Link> / </>}{p.nombre}
      </nav>
      <div className="row g-4">
        <div className="col-lg-6">
          {imgs.length ? <img className="mm-gallery-main" src={imgs[foto] ?? imgs[0]} alt={p.nombre} /> : <div className="mm-product-noimg rounded-4"><i className="bi bi-image" /></div>}
          {imgs.length > 1 && (
            <div className="d-flex gap-2 mt-2 flex-wrap">
              {imgs.map((u, i) => (
                <button key={u} type="button" className={`mm-thumb ${i === foto ? "active" : ""}`} onClick={() => setFoto(i)} aria-label={`Ver imagen ${i + 1}`}>
                  <img src={u} alt="" className="w-100 h-100 rounded-2" style={{ objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="col-lg-6">
          <div className="d-flex gap-2 mb-2 flex-wrap">
            {permiteCompra(p) && <span className="badge text-bg-light border">Compra</span>}
            {permiteAlquiler(p) && <span className="badge text-bg-info">Alquiler</span>}
            {p.condicion === "reacondicionado" && <span className="badge text-bg-warning">Reacondicionado</span>}
          </div>
          <h1 className="h2 fw-bold">{p.nombre}</h1>
          <p className="text-body-secondary mb-2">Vendido por <strong>{p.nombre_distribuidor}</strong></p>
          <div className="mb-3">
            {p.rating_cantidad > 0 ? <><Stars value={p.rating_promedio} size="1.1rem" /> <span className="text-body-secondary">{p.rating_promedio} ({p.rating_cantidad})</span></> : <span className="text-body-secondary">Sin calificaciones todavía</span>}
          </div>
          <div className="mb-3"><PrecioProducto producto={p} grande /></div>
          <p className={Number(p.stock) > 0 ? "text-success" : "text-danger"}>{Number(p.stock) > 0 ? `${p.stock} unidades disponibles` : "Agotado"}</p>
          <BuyBox key={p.id} p={p} />
          <div className="d-flex gap-2 mt-3">
            <button className="btn btn-outline-secondary" onClick={() => toggle(p.id)} aria-pressed={esFavorito(p.id)}><i className={`bi ${esFavorito(p.id) ? "bi-heart-fill text-danger" : "bi-heart"} me-1`} />Favorito</button>
            <button className="btn btn-outline-secondary" onClick={() => toggleComparar(p.id)} aria-pressed={enComparador(p.id)}><i className="bi bi-arrow-left-right me-1" />{enComparador(p.id) ? "Quitar de comparar" : "Comparar"}</button>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-7">
          <h2 className="h5">Descripción</h2>
          <p style={{ whiteSpace: "pre-line" }}>{p.descripcion}</p>
          <h2 className="h5 mt-4">Especificaciones</h2>
          <dl className="row">
            {specs.map(([k, v]) => <div className="col-12 d-flex border-bottom py-2" key={k}><dt className="col-5 fw-semibold">{k}</dt><dd className="col-7 mb-0">{v}</dd></div>)}
          </dl>
        </div>
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm mb-4"><div className="card-body"><h2 className="h5">Consultas</h2><ConsultaForm p={p} /></div></div>
        </div>
      </div>

      <section className="mt-4" aria-labelledby="resenas">
        <h2 className="h5" id="resenas">Calificaciones de compradores</h2>
        {resenas.length === 0 ? <p className="text-body-secondary">Aún no hay calificaciones. Solo pueden calificar quienes recibieron este producto.</p> : (
          <div className="d-grid gap-3">
            {resenas.map((r) => (
              <div key={r.id} className="border rounded-3 p-3 bg-white">
                <div className="d-flex justify-content-between"><strong>{r.nombre_comprador}</strong><small className="text-body-secondary">{fecha(r.fecha)}</small></div>
                <Stars value={r.puntuacion} />
                {r.comentario && <p className="mb-0 mt-1">{r.comentario}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
