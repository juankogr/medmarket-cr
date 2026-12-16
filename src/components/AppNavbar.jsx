import { useState } from "react"
import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useFavorites } from "../context/FavoritesContext"
import { useNotifications } from "../context/NotificationsContext"
import { logout } from "../services/authService"
import { showError, showSuccess } from "../lib/alert"

const IconLink = ({ to, icon, label, count }) => (
  <Link to={to} className="btn btn-outline-secondary border-0 position-relative" aria-label={label} title={label}>
    <i className={`bi ${icon} fs-5`} />
    {count > 0 && <span className="badge rounded-pill mm-badge-count">{count}</span>}
  </Link>
)

export const AppNavbar = () => {
  const { user, profile, rol } = useAuth()
  const { cantidadItems } = useCart()
  const { ids } = useFavorites()
  const { noLeidas } = useNotifications()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)

  async function handleLogout() {
    try {
      await logout()
      showSuccess("Sesión cerrada")
      navigate("/", { replace: true })
    } catch (error) {
      showError(error, "No fue posible cerrar la sesión.")
    }
  }

  const nombre = profile?.nombre || user?.displayName || user?.email

  return (
    <Navbar expand="xl" sticky="top" className="mm-header py-2" expanded={abierto} onToggle={setAbierto}>
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2 fw-bold" onClick={() => setAbierto(false)}>
          <span className="mm-logo"><i className="bi bi-cart3" /></span>
          <span>MedMarket CR</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" aria-label="Abrir navegación" />
        <Navbar.Collapse id="main-nav" onClick={(e) => { if (e.target.closest("a:not(.dropdown-toggle)")) setAbierto(false) }}>
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
            <Nav.Link as={NavLink} to="/catalogo">Catálogo</Nav.Link>
            <Nav.Link as={NavLink} to="/alquiler">Alquiler</Nav.Link>
            <Nav.Link as={Link} to="/#como-funciona">Cómo funciona</Nav.Link>
            {!user && <Nav.Link as={Link} to="/#distribuidores">Para distribuidores</Nav.Link>}
          </Nav>
          <div className="d-flex align-items-xl-center gap-1 flex-column flex-xl-row mt-3 mt-xl-0">
            <div className="d-flex gap-1">
              <IconLink to="/catalogo" icon="bi-search" label="Buscar" />
              <IconLink to="/favoritos" icon="bi-heart" label="Favoritos" count={ids.length} />
              <IconLink to="/carrito" icon="bi-bag" label="Carrito" count={cantidadItems} />
              {user && <IconLink to="/notificaciones" icon="bi-bell" label="Notificaciones" count={noLeidas} />}
            </div>
            {user ? (
              <>
                <NavDropdown title={nombre} align="end" id="user-menu">
                  <NavDropdown.Header>
                    <span className="badge text-bg-primary">{rol}</span>
                  </NavDropdown.Header>
                  <NavDropdown.Item as={Link} to="/cuenta">Mi cuenta</NavDropdown.Item>
                  {rol === "comprador" && (
                    <>
                      <NavDropdown.Item as={Link} to="/ordenes">Mis órdenes</NavDropdown.Item>
                      <NavDropdown.Item as={Link} to="/consultas">Mis consultas</NavDropdown.Item>
                    </>
                  )}
                  {rol === "distribuidor" && <NavDropdown.Item as={Link} to="/distribuidor">Panel de distribuidor</NavDropdown.Item>}
                  {rol === "administrador" && <NavDropdown.Item as={Link} to="/admin">Panel de administración</NavDropdown.Item>}
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>Cerrar sesión</NavDropdown.Item>
                </NavDropdown>
                {rol === "distribuidor" && (
                  <Link className="btn btn-primary" to="/distribuidor/productos/nuevo">Publicar producto</Link>
                )}
              </>
            ) : (
              <>
                <Link className="btn btn-outline-primary" to="/ingresar">Iniciar sesión</Link>
                <Link className="btn btn-primary" to="/registro">Publicar producto</Link>
              </>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}
