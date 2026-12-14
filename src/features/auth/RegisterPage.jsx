import { useState } from "react"
import { Link } from "react-router-dom"
import { authErrorMessage, register } from "../../services/authService"
import { showError, showSuccess } from "../../lib/alert"
import { PROVINCIAS, emptyRegister, validateRegister } from "./domain/user"

const Field = ({ label, name, form, errors, onChange, type = "text", col = "col-12", ...rest }) => (
  <div className={col}>
    <label className="form-label" htmlFor={name}>{label}</label>
    <input
      id={name}
      name={name}
      type={type}
      className={`form-control ${errors[name] ? "is-invalid" : ""}`}
      value={form[name]}
      onChange={onChange}
      {...rest}
    />
    {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
  </div>
)

export const RegisterPage = () => {
  const [form, setForm] = useState(emptyRegister)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const change = ({ target }) => {
    setForm((current) => ({ ...current, [target.name]: target.value }))
    setErrors((current) => ({ ...current, [target.name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const result = validateRegister(form)
    setErrors(result.errors)
    if (!result.isValid) return

    setSending(true)
    try {
      await register(result.data)
      showSuccess("Cuenta creada")
      // PublicRoute redirige automáticamente al detectar la sesión
    } catch (error) {
      console.error(error)
      showError(authErrorMessage(error))
      setSending(false)
    }
  }

  const esDistribuidor = form.rol === "distribuidor"
  const fieldProps = { form, errors, onChange: change }

  return (
    <main className="auth-page min-vh-100 d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8 col-xl-7">
            <div className="text-center mb-4">
              <h1 className="h2 mb-1">Crear cuenta</h1>
              <p className="text-body-secondary">Regístrese como comprador o como distribuidor.</p>
            </div>
            <div className="card border-0 shadow-lg">
              <div className="card-body p-4 p-md-5">
                <form onSubmit={submit} noValidate>
                  <div className="btn-group w-100 mb-4" role="group" aria-label="Tipo de cuenta">
                    <input type="radio" className="btn-check" name="rol" id="rol-comprador" value="comprador"
                      checked={form.rol === "comprador"} onChange={change} />
                    <label className="btn btn-outline-primary" htmlFor="rol-comprador">Soy comprador</label>
                    <input type="radio" className="btn-check" name="rol" id="rol-distribuidor" value="distribuidor"
                      checked={esDistribuidor} onChange={change} />
                    <label className="btn btn-outline-primary" htmlFor="rol-distribuidor">Soy distribuidor</label>
                  </div>

                  <div className="row g-3">
                    <Field label="Nombre" name="nombre" col="col-md-6" autoComplete="given-name" {...fieldProps} />
                    <Field label="Apellidos" name="apellidos" col="col-md-6" autoComplete="family-name" {...fieldProps} />
                    <Field label="Correo electrónico" name="correo" type="email" col="col-md-7" autoComplete="email" {...fieldProps} />
                    <Field label="Teléfono (opcional)" name="telefono" col="col-md-5" inputMode="numeric" placeholder="88887777" {...fieldProps} />

                    {esDistribuidor && (
                      <>
                        <div className="col-12"><hr className="my-1" /><h2 className="h6 mb-0 mt-3">Datos de la empresa</h2></div>
                        <Field label="Razón social" name="razon_social" {...fieldProps} />
                        <Field label="Cédula jurídica" name="cedula_juridica" col="col-md-5" placeholder="3-101-123456" {...fieldProps} />
                        <div className="col-md-7">
                          <label className="form-label" htmlFor="provincia">Provincia</label>
                          <select id="provincia" name="provincia" value={form.provincia} onChange={change}
                            className={`form-select ${errors.provincia ? "is-invalid" : ""}`}>
                            <option value="">Seleccione...</option>
                            {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                          {errors.provincia && <div className="invalid-feedback">{errors.provincia}</div>}
                        </div>
                        <Field label="Dirección" name="direccion" {...fieldProps} />
                        <div className="col-12">
                          <div className="alert alert-info small mb-0">
                            Su cuenta quedará pendiente hasta que un administrador revise y apruebe su documentación.
                          </div>
                        </div>
                        <div className="col-12"><hr className="my-1" /></div>
                      </>
                    )}

                    <Field label="Contraseña" name="password" type="password" col="col-md-6" autoComplete="new-password" {...fieldProps} />
                    <Field label="Confirmar contraseña" name="confirmPassword" type="password" col="col-md-6" autoComplete="new-password" {...fieldProps} />

                    <div className="col-12">
                      <button className="btn btn-primary w-100" disabled={sending}>
                        {sending ? "Creando cuenta..." : "Crear cuenta"}
                      </button>
                    </div>
                  </div>

                  <p className="text-center text-body-secondary mt-4 mb-0">
                    ¿Ya tiene cuenta? <Link to="/ingresar">Iniciar sesión</Link>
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
