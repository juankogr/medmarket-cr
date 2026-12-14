import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { PageSpinner } from "../components/PageSpinner"

// Exige sesión y que el rol del usuario esté en la lista: <RoleRoute roles={["distribuidor"]} />
export const RoleRoute = ({ roles }) => {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageSpinner />
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location }} />

  if (!profile) {
    return (
      <div className="alert alert-warning" role="alert">
        No se encontró el perfil de su cuenta. Cierre sesión e intente nuevamente.
      </div>
    )
  }

  return roles.includes(profile.rol) ? <Outlet /> : <Navigate to="/" replace />
}
