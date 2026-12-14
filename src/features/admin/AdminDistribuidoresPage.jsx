import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { resolverDistribuidor, subscribeDistribuidores, subscribeUsuarios } from "../../services/adminService"
import { revisarDocumento, subscribeTodosDocumentos } from "../../services/documentoService"
import { fechaHora } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"

const BADGE = { pendiente: "warning", aprobado: "success", rechazado: "danger" }

export const AdminDistribuidoresPage = () => {
  const { user } = useAuth()
  const [dists, setDists] = useState(null)
  const [usuarios, setUsuarios] = useState([])
  const [docs, setDocs] = useState([])
  const [filtro, setFiltro] = useState("pendiente")

  useEffect(() => {
    const err = (e) => { console.error(e); showError("No se pudo cargar la información. ¿Publicaste las reglas nuevas?") }
    const u1 = subscribeDistribuidores(setDists, err)
    const u2 = subscribeUsuarios(setUsuarios, err)
    const u3 = subscribeTodosDocumentos(setDocs, err)
    return () => { u1(); u2(); u3() }
  }, [])

  if (dists === null) return <PageSpinner />
  const usuarioDe = (uid) => usuarios.find((u) => u.id === uid)
  const lista = dists.filter((d) => !filtro || d.estado_aprobacion === filtro)

  async function decidir(uid, decision) {
    try { await resolverDistribuidor(uid, decision, { uid: user.uid }); showSuccess(`Distribuidor ${decision}`) } catch (e) { showError(e) }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h2 mb-0">Distribuidores</h1>
        <select className="form-select w-auto" value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por estado">
          <option value="">Todos</option><option value="pendiente">Pendientes</option><option value="aprobado">Aprobados</option><option value="rechazado">Rechazados</option>
        </select>
      </div>
      {lista.length === 0 ? <p className="text-body-secondary">No hay distribuidores en este estado.</p> : (
        <div className="d-grid gap-3">
          {lista.map((d) => {
            const u = usuarioDe(d.id)
            const misDocs = docs.filter((x) => x.id_distribuidor === d.id)
            return (
              <div key={d.id} className="card border-0 shadow-sm"><div className="card-body">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <h2 className="h5 mb-0">{d.razon_social}</h2>
                    <div className="small text-body-secondary">Cédula jurídica {d.cedula_juridica} · {d.provincia}</div>
                    <div className="small">{u ? `${u.nombre} ${u.apellidos} · ${u.correo} · ${u.telefono}` : ""}</div>
                    <div className="small text-body-secondary">{d.direccion}</div>
                  </div>
                  <div className="text-end">
                    <span className={`badge text-bg-${BADGE[d.estado_aprobacion]}`}>{d.estado_aprobacion}</span>
                    {d.fecha_aprobacion && <div className="small text-body-secondary">{fechaHora(d.fecha_aprobacion)}</div>}
                  </div>
                </div>
                <div className="mt-3">
                  <div className="small fw-semibold">Documentos ({misDocs.length})</div>
                  {misDocs.length === 0 && <div className="small text-body-secondary">No ha subido documentos.</div>}
                  {misDocs.map((x) => (
                    <div key={x.id} className="d-flex justify-content-between align-items-center small py-1 flex-wrap gap-2">
                      <span>{x.tipo_documento}: <a href={x.url_archivo} target="_blank" rel="noreferrer noopener">abrir enlace</a> <span className={`badge text-bg-${BADGE[x.estado_revision]}`}>{x.estado_revision}</span></span>
                      <span className="d-flex gap-1">
                        <button className="btn btn-outline-success btn-sm" onClick={() => revisarDocumento(x.id, "aprobado").catch(showError)}>Aprobar</button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => revisarDocumento(x.id, "rechazado").catch(showError)}>Rechazar</button>
                      </span>
                    </div>
                  ))}
                </div>
                <div className="d-flex gap-2 mt-3">
                  {d.estado_aprobacion !== "aprobado" && <button className="btn btn-success btn-sm" onClick={() => decidir(d.id, "aprobado")}>Aprobar distribuidor</button>}
                  {d.estado_aprobacion !== "rechazado" && <button className="btn btn-outline-danger btn-sm" onClick={() => decidir(d.id, "rechazado")}>Rechazar</button>}
                </div>
              </div></div>
            )
          })}
        </div>
      )}
    </>
  )
}
