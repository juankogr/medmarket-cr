import { Link } from "react-router-dom"
import { useCatalog } from "../context/CatalogContext"

export const AppFooter = () => {
  const { categorias } = useCatalog()
  return (
    <footer className="mm-footer py-5 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <strong className="text-white">MedMarket CR</strong>
            <p className="small mt-2 mb-0">Un espacio para descubrir soluciones médicas en Costa Rica.</p>
          </div>
          <div className="col-6 col-md-2">
            <h2 className="h6 text-white">Navegación</h2>
            <ul className="list-unstyled small mb-0">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/catalogo">Catálogo</Link></li>
              <li><Link to="/alquiler">Alquiler</Link></li>
              <li><Link to="/comparar">Comparar</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-3">
            <h2 className="h6 text-white">Categorías</h2>
            <ul className="list-unstyled small mb-0">
              {categorias.slice(0, 5).map((c) => (
                <li key={c.id}><Link to={`/catalogo?categoria=${c.id}`}>{c.nombre}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-3">
            <h2 className="h6 text-white">Ayuda</h2>
            <ul className="list-unstyled small mb-0">
              <li><Link to="/#como-funciona">Cómo funciona</Link></li>
              <li><Link to="/ingresar">Ingresar</Link></li>
              <li><Link to="/registro">Crear cuenta</Link></li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary mt-4" />
        <p className="small mb-0">
          Prototipo académico. Los precios, proveedores y existencias son demostrativos y no se procesan pagos reales.
        </p>
      </div>
    </footer>
  )
}
