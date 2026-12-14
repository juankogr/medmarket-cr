import { useEffect, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { TIPOS_DOCUMENTO, agregarDocumento, eliminarDocumento, subscribeDocumentosDe } from "../../services/documentoService"
import { fechaHora } from "../../lib/format"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"

const BADGE = { pendiente: "warning", aprobado: "success", rechazado: "danger" }

export const DocumentosPage = () => {
  const { distribuidor } = useOutletContext()
  const [lista, setLista] = useState(null)
  const [tipo, setTipo] = useState("")
  const [url, setUrl] = useState("")

  useEffect(() => subscribeDocumentosDe(distribuidor.uid, setLista, (e) => { console.error(e); setLista([]) }), [distribuidor.uid])
  if (lista === null) return <PageSpinner />

  async function agregar(e) {
    e.preventDefault()
    try { await agregarDocumento(distribuidor.uid, { tipo_documento: tipo, url_archivo: url }); setTipo(""); setUrl(""); showSuccess("Documento enviado a revisión") } catch (error) { showError(error) }
  }

  return (
    <>
      <h1 className="h2 mb-3">Documentos</h1>
      <p className="text-body-secondary">Comparte el enlace a tus documentos (por ejemplo, un archivo en Google Drive con acceso para el administrador). Un administrador los revisará.</p>
      <form className="row g-2 mb-4" onSubmit={agregar}>
        <div className="col-md-3"><label className="visually-hidden" htmlFor="d-tipo">Tipo</label><select id="d-tipo" className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Tipo de documento</option>{TIPOS_DOCUMENTO.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="col-md-7"><label className="visually-hidden" htmlFor="d-url">Enlace</label><input id="d-url" className="form-control" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="col-md-2 d-grid"><button className="btn btn-primary">Agregar</button></div>
      </form>
      {lista.length === 0 ? <p className="text-body-secondary">No has agregado documentos.</p> : (
        <div className="list-group shadow-sm">
          {lista.map((d) => (
            <div key={d.id} className="list-group-item d-flex justify-content-between align-items-center gap-3 flex-wrap">
              <div><div className="fw-semibold">{d.tipo_documento}</div><a href={d.url_archivo} target="_blank" rel="noreferrer noopener" className="small">{d.url_archivo}</a><div className="small text-body-secondary">{fechaHora(d.fecha_subida)}</div></div>
              <div className="d-flex gap-2 align-items-center"><span className={`badge text-bg-${BADGE[d.estado_revision]}`}>{d.estado_revision}</span><button className="btn btn-outline-danger btn-sm" onClick={() => eliminarDocumento(d.id).catch(showError)}>Quitar</button></div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
