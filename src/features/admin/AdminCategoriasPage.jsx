import { useEffect, useState } from "react"
import { cargarCategoriasDemo, eliminarCategoria, guardarCategoria } from "../../services/adminService"
import { subscribeCategorias } from "../../services/catalogService"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"
import { norm } from "../../domain/catalog"

const vacio = { id: "", nombre: "", descripcion: "", icono: "box-seam", estado: "activa" }

export const AdminCategoriasPage = () => {
  const [lista, setLista] = useState(null)
  const [form, setForm] = useState(vacio)
  const [editando, setEditando] = useState(false)
  useEffect(() => subscribeCategorias((l) => setLista(l.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))), (e) => { console.error(e); setLista([]) }), [])
  if (lista === null) return <PageSpinner />

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function guardar(e) {
    e.preventDefault()
    const nombre = form.nombre.trim()
    if (nombre.length < 3) return showError("El nombre debe tener al menos 3 caracteres.")
    const id = editando ? form.id : norm(nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    if (!editando && lista.some((c) => c.id === id)) return showError("Ya existe una categoría con ese nombre.")
    try {
      await guardarCategoria(id, { nombre, descripcion: form.descripcion.trim(), icono: form.icono.trim() || "box-seam", estado: form.estado })
      showSuccess("Categoría guardada"); setForm(vacio); setEditando(false)
    } catch (error) { showError(error) }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h2 mb-0">Categorías</h1>
        <button className="btn btn-outline-primary" onClick={() => cargarCategoriasDemo().then(() => showSuccess("Categorías cargadas")).catch(showError)}>Cargar categorías del prototipo</button>
      </div>
      <form className="card border-0 shadow-sm mb-4" onSubmit={guardar}><div className="card-body row g-2">
        <div className="col-md-3"><label className="form-label small" htmlFor="k-n">Nombre</label><input id="k-n" className="form-control" value={form.nombre} onChange={set("nombre")} /></div>
        <div className="col-md-4"><label className="form-label small" htmlFor="k-d">Descripción</label><input id="k-d" className="form-control" value={form.descripcion} onChange={set("descripcion")} /></div>
        <div className="col-md-2"><label className="form-label small" htmlFor="k-i">Ícono (Bootstrap Icons)</label><input id="k-i" className="form-control" value={form.icono} onChange={set("icono")} /></div>
        <div className="col-md-1"><label className="form-label small" htmlFor="k-e">Estado</label><select id="k-e" className="form-select" value={form.estado} onChange={set("estado")}><option value="activa">activa</option><option value="inactiva">inactiva</option></select></div>
        <div className="col-md-2 d-flex align-items-end gap-1"><button className="btn btn-primary flex-grow-1">{editando ? "Guardar" : "Crear"}</button>{editando && <button type="button" className="btn btn-outline-secondary" onClick={() => { setForm(vacio); setEditando(false) }}>X</button>}</div>
      </div></form>
      <div className="table-responsive card border-0 shadow-sm">
        <table className="table align-middle mb-0">
          <thead><tr><th>Categoría</th><th>Descripción</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan="4" className="text-center text-body-secondary py-4">No hay categorías. Usa el botón para cargar las del prototipo.</td></tr>}
            {lista.map((c) => (
              <tr key={c.id}>
                <td><i className={`bi bi-${c.icono} me-2`} />{c.nombre}</td><td className="small">{c.descripcion}</td><td><span className={`badge text-bg-${c.estado === "inactiva" ? "secondary" : "success"}`}>{c.estado}</span></td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-outline-primary btn-sm me-1" onClick={() => { setForm({ ...vacio, ...c }); setEditando(true) }}>Editar</button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => eliminarCategoria(c.id).then(() => showSuccess("Categoría eliminada")).catch(showError)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
