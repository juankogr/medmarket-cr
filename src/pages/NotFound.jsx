import { Link } from "react-router-dom"

export const NotFound = () => (
  <div className="text-center py-5">
    <h1 className="display-4 fw-bold">404</h1>
    <p className="text-body-secondary">La página que busca no existe.</p>
    <Link className="btn btn-primary" to="/">Volver al inicio</Link>
  </div>
)
