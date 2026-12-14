import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { cambiarEstadoUsuario, subscribeUsuarios } from "../../services/adminService"
import { fecha } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"

export const AdminUsuariosPage = () => {
  const { user } = useAuth()
  const [lista, setLista] = useState(null)
  const [q, setQ] = useState("")
  useEffect(() => subscribeUsuarios((l) => setLista(l.sort((a, b) => (b.fecha_registro?.toMillis?.() ?? 0) - (a.fecha_registro?.toMillis?.() ?? 0))), (e) => { console.error(e); setLista([]) }), [])
  if (lista === null) return <PageSpinner />
  const filtrada = lista.filter((u) => `${u.nombre} ${u.apellidos} ${u.correo}`.toLowerCase().includes(q.toLowerCase()))

  async function cambiar(u, estado) {
    try { await cambiarEstadoUsuario(u.id, estado); showSuccess(`Usuario ${estado}`) } catch (e) { showError(e) }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h2 mb-0">Usuarios</h1>
        <input className="form-control product-search" type="search" placeholder="Buscar..." aria-label="Buscar usuario" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="table-responsive card border-0 shadow-sm">
        <table className="table align-middle mb-0">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registro</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {filtrada.map((u) => (
              <tr key={u.id}>
                <td>{u.nombre} {u.apellidos}</td><td className="small">{u.correo}</td><td><span className="badge text-bg-primary">{u.rol}</span></td><td>{fecha(u.fecha_registro)}</td>
                <td><span className={`badge text-bg-${u.estado === "activo" ? "success" : "danger"}`}>{u.estado}</span></td>
                <td className="text-end">
                  {u.id !== user.uid && (u.estado === "activo"
                    ? <button className="btn btn-outline-danger btn-sm" onClick={() => cambiar(u, "bloqueado")}>Bloquear</button>
                    : <button className="btn btn-outline-success btn-sm" onClick={() => cambiar(u, "activo")}>Activar</button>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small text-body-secondary mt-2">Un usuario bloqueado ya no puede crear órdenes ni consultas.</p>
    </>
  )
}
