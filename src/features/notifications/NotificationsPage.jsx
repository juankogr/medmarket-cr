import { Link } from "react-router-dom"
import { useNotifications } from "../../context/NotificationsContext"
import { marcarLeida, marcarTodasLeidas } from "../../services/notificacionService"
import { fechaHora } from "../../lib/format"
import { showError } from "../../lib/alert"

export const NotificationsPage = () => {
  const { lista, noLeidas } = useNotifications()
  const marcar = (fn) => fn().catch((e) => showError(e))

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 mb-0">Notificaciones</h1>
        <button className="btn btn-outline-secondary btn-sm" disabled={noLeidas === 0} onClick={() => marcar(() => marcarTodasLeidas(lista))}>Marcar todas como leídas</button>
      </div>
      {lista.length === 0 ? <p className="text-body-secondary">No tienes notificaciones.</p> : (
        <div className="list-group shadow-sm">
          {lista.map((n) => (
            <div key={n.id} className={`list-group-item d-flex justify-content-between gap-3 ${n.leida ? "" : "list-group-item-primary"}`}>
              <div>
                <div className="fw-semibold">{n.titulo}</div>
                <div className="small">{n.mensaje}</div>
                <div className="small text-body-secondary">{fechaHora(n.fecha_envio)}</div>
              </div>
              <div className="d-flex flex-column gap-1 align-items-end">
                {n.enlace && <Link to={n.enlace} className="btn btn-sm btn-outline-primary" onClick={() => !n.leida && marcar(() => marcarLeida(n.id))}>Abrir</Link>}
                {!n.leida && <button className="btn btn-link btn-sm p-0" onClick={() => marcar(() => marcarLeida(n.id))}>Marcar leída</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
