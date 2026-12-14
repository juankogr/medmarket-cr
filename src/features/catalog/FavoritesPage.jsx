import { Link } from "react-router-dom"
import { useCatalog } from "../../context/CatalogContext"
import { useFavorites } from "../../context/FavoritesContext"
import { useAuth } from "../../context/AuthContext"
import { ProductCard } from "../../components/ProductCard"
import { PageSpinner } from "../../components/PageSpinner"

export const FavoritesPage = () => {
  const { user } = useAuth()
  const { porId, loading } = useCatalog()
  const { ids } = useFavorites()
  if (loading) return <PageSpinner />
  const lista = ids.map((id) => porId[id]).filter(Boolean)
  const noDisponibles = ids.length - lista.length

  return (
    <>
      <h1 className="h2 mb-4">Mis favoritos</h1>
      {!user ? (
        <div className="alert alert-info">Inicia sesión para guardar productos favoritos. <Link to="/ingresar" state={{ from: { pathname: "/favoritos" } }}>Ingresar</Link></div>
      ) : lista.length === 0 ? (
        <div className="text-center py-5"><p className="text-body-secondary">Todavía no tienes favoritos.</p><Link to="/catalogo" className="btn btn-primary">Explorar catálogo</Link></div>
      ) : (
        <div className="row g-4">{lista.map((p) => <div className="col-md-6 col-lg-4" key={p.id}><ProductCard producto={p} /></div>)}</div>
      )}
      {noDisponibles > 0 && <p className="small text-body-secondary mt-3">{noDisponibles} {noDisponibles === 1 ? "favorito ya no está disponible" : "favoritos ya no están disponibles"}.</p>}
    </>
  )
}
