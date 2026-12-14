import { useState } from "react"
import { Link } from "react-router-dom"
import { authErrorMessage, resetPassword } from "../../services/authService"
import { showError, showSuccess } from "../../lib/alert"

export const ForgotPasswordPage = () => {
  const [correo, setCorreo] = useState("")
  const [sending, setSending] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    try {
      await resetPassword(correo)
      await showSuccess("Si el correo está registrado, recibirá las instrucciones.")
      setCorreo("")
    } catch (error) {
      console.error(error)
      showError(authErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="auth-page min-vh-100 d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="text-center mb-4">
              <h1 className="h2 mb-1">Recuperar contraseña</h1>
              <p className="text-body-secondary">Le enviaremos un enlace a su correo para crear una nueva.</p>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4 p-md-5">
                <form onSubmit={submit}>
                  <div className="form-floating">
                    <input
                      id="correo"
                      type="email"
                      className="form-control"
                      placeholder="nombre@correo.com"
                      autoComplete="email"
                      required
                      value={correo}
                      onChange={(event) => setCorreo(event.target.value)}
                    />
                    <label htmlFor="correo">Correo electrónico</label>
                  </div>
                  <button className="btn btn-primary w-100 mt-4" disabled={sending}>
                    {sending ? "Enviando..." : "Enviar enlace"}
                  </button>
                  <p className="text-center mt-4 mb-0">
                    <Link to="/ingresar">Volver a iniciar sesión</Link>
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
