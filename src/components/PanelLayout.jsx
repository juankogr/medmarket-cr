import { NavLink } from "react-router-dom"

// Estructura común de los paneles: menú lateral + contenido
export const PanelLayout = ({ titulo, enlaces, children }) => (
  <div className="container py-4">
    <div className="row g-4">
      <aside className="col-lg-3 col-xl-2">
        <div className="card border-0 shadow-sm"><div className="card-body">
          <h2 className="h6 text-body-secondary text-uppercase mb-2">{titulo}</h2>
          <nav className="d-grid gap-1" aria-label={titulo}>
            {enlaces.map(([to, texto, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `mm-sidebar-link ${isActive ? "active" : ""}`}>{texto}</NavLink>
            ))}
          </nav>
        </div></div>
      </aside>
      <section className="col-lg-9 col-xl-10">{children}</section>
    </div>
  </div>
)
