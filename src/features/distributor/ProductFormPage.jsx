import { useEffect, useState } from "react"
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom"
import { doc, getDoc } from "firebase/firestore"
import { db } from "../../lib/firebase"
import { useCatalog } from "../../context/CatalogContext"
import { emptyProduct, productToForm, validateProduct } from "../../domain/product"
import { actualizarProducto, crearProducto } from "../../services/productRepository"
import { showError, showSuccess } from "../../lib/alert"
import { PageSpinner } from "../../components/PageSpinner"
import { ProductForm } from "./ProductForm"

export const ProductFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { distribuidor, aprobado } = useOutletContext()
  const { categorias } = useCatalog()
  const [values, setValues] = useState(emptyProduct)
  const [original, setOriginal] = useState(null)
  const [cargando, setCargando] = useState(Boolean(id))
  const [errors, setErrors] = useState({})
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!id) return undefined
    let cancelado = false
    getDoc(doc(db, "productos", id))
      .then((s) => {
        if (cancelado) return
        if (!s.exists() || s.data().id_distribuidor !== distribuidor.uid) { showError("No se encontró el producto."); navigate("/distribuidor/productos", { replace: true }); return }
        setOriginal({ id: s.id, ...s.data() })
        setValues(productToForm(s.data()))
        setCargando(false)
      })
      .catch((e) => { if (!cancelado) { showError(e); navigate("/distribuidor/productos", { replace: true }) } })
    return () => { cancelado = true }
  }, [id, distribuidor.uid, navigate])

  if (cargando) return <PageSpinner />
  if (!aprobado) return <div className="alert alert-warning">Podrás publicar productos cuando tu cuenta sea aprobada.</div>

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    const { data, errors: er } = validateProduct(values)
    setErrors(er)
    if (Object.keys(er).length) return
    setGuardando(true)
    try {
      const ctx = { distribuidor, categoria: categorias.find((c) => c.id === data.id_categoria) }
      if (id) await actualizarProducto(id, data, ctx)
      else await crearProducto(data, ctx)
      showSuccess(id ? "Producto actualizado" : "Producto publicado")
      navigate("/distribuidor/productos")
    } catch (error) {
      showError(error, "No se pudo guardar el producto.")
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <h1 className="h2 mb-3">{id ? "Editar producto" : "Publicar producto"}</h1>
      {categorias.length === 0 && <div className="alert alert-warning">No hay categorías creadas. Un administrador debe cargarlas primero.</div>}
      <ProductForm values={values} errors={errors} onChange={onChange} onSubmit={onSubmit} onCancel={() => navigate("/distribuidor/productos")} categorias={categorias} guardando={guardando} edicion={Boolean(id)} permitirEstadoSuspendido={original?.estado === "suspendido"} />
      <p className="mt-3"><Link to="/distribuidor/productos">Volver a mis productos</Link></p>
    </>
  )
}
