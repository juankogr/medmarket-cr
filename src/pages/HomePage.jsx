import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCatalog } from "../context/CatalogContext"
import { HERO_IMAGE } from "../data/demo"
import { ProductCard } from "../components/ProductCard"
import { PageSpinner } from "../components/PageSpinner"

const PASOS = [
  ["01", "Busca", "Encuentra equipos e insumos."],
  ["02", "Compara", "Revisa precios y disponibilidad."],
  ["03", "Compra o alquila", "Elige la modalidad adecuada."],
  ["04", "Recibe seguimiento de tu orden", "Consulta el estado desde tu cuenta."],
]

export const HomePage = () => {
  const [q, setQ] = useState("")
  const navigate = useNavigate()
  const { rol } = useAuth()
  const { categorias, productos, loading, error } = useCatalog()

  const destacados = [...productos]
    .sort((a, b) => (b.rating_promedio || 0) - (a.rating_promedio || 0) || (b.fecha_publicacion?.toMillis?.() ?? 0) - (a.fecha_publicacion?.toMillis?.() ?? 0))
    .slice(0, 3)

  function buscar(e) {
    e.preventDefault()
    navigate(q.trim() ? `/catalogo?q=${encodeURIComponent(q.trim())}` : "/catalogo")
  }

  return (
    <>
      <section className="mm-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="mm-pill mb-4">Tu mercado de salud, más conectado</span>
              <h1 className="mt-4 mb-3">Equipos médicos, insumos y alquileres en un solo lugar</h1>
              <p className="fs-5 text-body-secondary">
                Explora y compara opciones de proveedores autorizados en Costa Rica, con precios claros e inventario a la vista.
              </p>
              <form className="mm-search my-4" onSubmit={buscar} role="search">
                <label htmlFor="hero-q" className="visually-hidden">Buscar productos</label>
                <input id="hero-q" className="form-control form-control-lg" placeholder="¿Qué equipo o insumo necesitas?" value={q} onChange={(e) => setQ(e.target.value)} />
                <button className="btn btn-primary btn-lg text-nowrap" type="submit">Buscar productos</button>
              </form>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/catalogo" className="btn btn-primary btn-lg">Explorar catálogo</Link>
                <Link to="/alquiler" className="btn btn-outline-primary btn-lg bg-white">Ver opciones de alquiler</Link>
              </div>
              <p className="small text-body-secondary mt-4 mb-0">Los precios, proveedores y existencias mostrados son demostrativos.</p>
            </div>
            <div className="col-lg-6">
              <div className="mm-hero-img-wrap">
                <img className="mm-hero-img" src={HERO_IMAGE} alt="Monitor de signos vitales en un entorno hospitalario" />
                <div className="mm-float-card">
                  <i className="bi bi-activity" />
                  <div><div className="fw-semibold small">Equipamiento verificado</div><div className="small text-body-secondary">Compra y alquiler</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mm-section">
        <div className="container">
          <p className="mm-eyebrow mb-1">Encuentra lo que necesitas</p>
          <h2 className="mm-section-title mb-4">Explora por categoría</h2>
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? <PageSpinner /> : categorias.length === 0 ? (
            <div className="alert alert-info">
              Aún no hay categorías.{rol === "administrador" ? <> Cárgalas desde el <Link to="/admin/categorias">panel de administración</Link>.</> : " Un administrador debe cargarlas."}
            </div>
          ) : (
            <div className="row g-3">
              {categorias.map((c) => (
                <div className="col-6 col-md-4 col-lg-2" key={c.id}>
                  <Link to={`/catalogo?categoria=${c.id}`} className="mm-cat mm-card-hover">
                    <span className="mm-icon mb-3"><i className={`bi bi-${c.icono || "box-seam"}`} /></span>
                    <div className="fw-semibold">{c.nombre}</div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mm-section pt-0">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <p className="mm-eyebrow mb-1">Selección para explorar</p>
              <h2 className="mm-section-title mb-0">Productos destacados</h2>
            </div>
            <Link to="/catalogo" className="btn btn-outline-primary">Ver todo el catálogo</Link>
          </div>
          {!loading && destacados.length === 0 ? (
            <div className="alert alert-info">Todavía no hay productos publicados. Cuando un distribuidor aprobado publique, aparecerán aquí.</div>
          ) : (
            <div className="row g-4">
              {destacados.map((p) => <div className="col-md-6 col-lg-4" key={p.id}><ProductCard producto={p} /></div>)}
            </div>
          )}
        </div>
      </section>

      <section className="mm-trust py-4">
        <div className="container">
          <div className="row g-3">
            {[
              ["bi-tag", "Precios transparentes", "Compara opciones con claridad."],
              ["bi-box-seam", "Inventario actualizado", "Consulta existencias en tiempo real."],
              ["bi-patch-check", "Proveedores verificados", "Distribuidores aprobados por un administrador."],
            ].map(([icon, t, d]) => (
              <div className="col-md-4 d-flex gap-3 align-items-center" key={t}>
                <span className="mm-icon"><i className={`bi ${icon}`} /></span>
                <div><div className="fw-semibold">{t}</div><div className="small text-body-secondary">{d}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mm-section mm-band-rent">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <p className="mm-eyebrow mb-1">Alquiler a tu ritmo</p>
              <h2 className="mm-section-title">Soluciones flexibles para necesidades temporales</h2>
              <p className="text-body-secondary">Explora equipos disponibles para períodos cortos o prolongados y reserva las fechas que necesitas.</p>
              <Link to="/alquiler" className="btn btn-primary">Explorar alquileres</Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {[["Por día", "Para uso puntual"], ["Por semana", "Más flexibilidad"], ["Por mes", "Para períodos largos"]].map(([t, d]) => (
                  <div className="col-sm-4" key={t}><div className="mm-period"><div className="fw-bold">{t}</div><div className="small text-body-secondary">{d}</div></div></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mm-section" id="como-funciona">
        <div className="container">
          <p className="mm-eyebrow mb-1">Cómo funciona</p>
          <h2 className="mm-section-title mb-4">Una experiencia sencilla, del descubrimiento al seguimiento.</h2>
          <div className="row g-4">
            {PASOS.map(([n, t, d]) => (
              <div className="col-sm-6 col-lg-3" key={n}>
                <span className="mm-step-n mb-3">{n}</span>
                <h3 className="h6">{t}</h3>
                <p className="small text-body-secondary mb-0">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mm-section pt-0" id="distribuidores">
        <div className="container">
          <div className="mm-cta">
            <p className="mm-eyebrow" style={{ color: "#6fe0d6" }}>Para distribuidores</p>
            <h2 className="fw-bold">Llega a más centros de salud</h2>
            <p className="mb-4">Organiza catálogo, inventario y órdenes en un solo panel.</p>
            <div className="d-flex flex-wrap gap-2">
              {rol === "distribuidor" ? (
                <Link to="/distribuidor" className="btn btn-light">Ir a mi panel</Link>
              ) : (
                <>
                  <Link to="/registro" className="btn btn-light">Registrar mi negocio</Link>
                  <Link to="/ingresar" className="btn btn-outline-light">Ya tengo cuenta</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
