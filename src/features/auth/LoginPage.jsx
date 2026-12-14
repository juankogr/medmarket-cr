import { useState } from "react"
import { Link } from "react-router-dom"
import { authErrorMessage, login } from "../../services/authService"
import { showError, showSuccess } from "../../lib/alert"

export const LoginPage = () => {
  const [form, setForm] = useState({ correo: "", password: "" })
  const [sending, setSending] = useState(false)

  const change = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    try {
      await login(form.correo, form.password)
      showSuccess("Bienvenido")
      // PublicRoute redirige automáticamente al detectar la sesión
    } catch (error) {
      console.error(error)
      showError(authErrorMessage(error))
      setSending(false)
    }
  }

  return (
    <main className="auth-page min-vh-100 d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-3">
                <span className="mm-logo">+</span>
                <span className="fw-bold fs-5 text-body">MedMarket CR</span>
              </Link>
              <h1 className="h2 mb-1">Iniciar sesión</h1>
              <p className="text-body-secondary">Acceda para comprar, alquilar o administrar sus productos.</p>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4 p-md-5">
                <form onSubmit={submit}>
                  <div className="form-floating mb-3">
                    <input
                      id="correo"
                      name="correo"
                      type="email"
                      className="form-control"
                      placeholder="nombre@correo.com"
                      autoComplete="email"
                      required
                      value={form.correo}
                      onChange={change}
                    />
                    <label htmlFor="correo">Correo electrónico</label>
                  </div>
                  <div className="form-floating">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="form-control"
                      placeholder="Contraseña"
                      autoComplete="current-password"
                      required
                      value={form.password}
                      onChange={change}
                    />
                    <label htmlFor="password">Contraseña</label>
                  </div>
                  <div className="text-end mt-2">
                    <Link to="/recuperar" className="small">¿Olvidó su contraseña?</Link>
                  </div>
                  <button className="btn btn-primary w-100 mt-4" disabled={sending}>
                    {sending ? "Ingresando..." : "Ingresar"}
                  </button>
                  <p className="text-center text-body-secondary mt-4 mb-0">
                    ¿No tiene cuenta? <Link to="/registro">Crear cuenta</Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
