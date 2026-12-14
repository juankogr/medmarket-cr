import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { PageSpinner } from "../components/PageSpinner"

// Pantallas solo para visitantes (ingresar, registro). Con sesión, redirige.
export const PublicRoute = () => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageSpinner />

  const destino = location.state?.from?.pathname || "/"
  return user ? <Navigate to={destino} replace /> : <Outlet />
}
