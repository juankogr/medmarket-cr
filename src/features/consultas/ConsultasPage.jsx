import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { responderConsulta, subscribeConsultas } from "../../services/consultaService"
import { fechaHora } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"

const Responder = ({ consulta }) => {
  const [texto, setTexto] = useState("")
  const [enviando, setEnviando] = useState(false)
  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    try { await responderConsulta(consulta, texto); showSuccess("Respuesta enviada") } catch (error) { showError(error) } finally { setEnviando(false) }
  }
  return (
    <form onSubmit={enviar} className="d-flex gap-2 mt-2">
      <label className="visually-hidden" htmlFor={`r-${consulta.id}`}>Respuesta</label>
      <input id={`r-${consulta.id}`} className="form-control" maxLength="800" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu respuesta" />
      <button className="btn btn-primary" disabled={enviando || texto.trim().length < 2}>Responder</button>
    </form>
  )
}

export const ConsultasPage = ({ vista }) => {
  const { user } = useAuth()
  const [lista, setLista] = useState(null)
  const campo = vista === "distribuidor" ? "id_distribuidor" : "id_comprador"
  useEffect(() => subscribeConsultas(campo, user.uid, setLista, (e) => { console.error(e); setLista([]) }), [campo, user.uid])
  if (lista === null) return <PageSpinner />

  return (
    <>
      <h1 className="h2 mb-4">{vista === "distribuidor" ? "Consultas de compradores" : "Mis consultas"}</h1>
      {lista.length === 0 ? <p className="text-body-secondary">{vista === "distribuidor" ? "No has recibido consultas." : <>Aún no has enviado consultas. Puedes hacerlas desde la ficha de cada <Link to="/catalogo">producto</Link>.</>}</p> : (
        <div className="d-grid gap-3">
          {lista.map((c) => (
            <div key={c.id} className="card border-0 shadow-sm"><div className="card-body">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <Link to={`/producto/${c.id_producto}`} className="fw-semibold">{c.nombre_producto}</Link>
                <span className={`badge text-bg-${c.respuesta ? "success" : "warning"}`}>{c.respuesta ? "Respondida" : "Pendiente"}</span>
              </div>
              <p className="mb-1 mt-2">{vista === "distribuidor" && <strong>{c.nombre_comprador}: </strong>}{c.pregunta}</p>
              <div className="small text-body-secondary">{fechaHora(c.fecha_consulta)}</div>
              {c.respuesta ? <div className="mt-2 p-2 bg-light rounded-3"><strong>Respuesta:</strong> {c.respuesta}<div className="small text-body-secondary">{fechaHora(c.fecha_respuesta)}</div></div>
                : vista === "distribuidor" && <Responder consulta={c} />}
            </div></div>
          ))}
        </div>
      )}
    </>
  )
}
