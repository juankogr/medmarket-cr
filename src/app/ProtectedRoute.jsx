import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { PageSpinner } from "../components/PageSpinner"

// Exige tener sesión iniciada
export const ProtectedRoute = () => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageSpinner />
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location }} />

  return <Outlet />
}
