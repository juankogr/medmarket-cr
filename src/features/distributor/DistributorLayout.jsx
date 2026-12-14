import { useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { doc, onSnapshot } from "firebase/firestore"
import { db } from "../../lib/firebase"
import { useAuth } from "../../context/AuthContext"
import { PanelLayout } from "../../components/PanelLayout"
import { PageSpinner } from "../../components/PageSpinner"

const ENLACES = [
  ["/distribuidor", "Resumen", true],
  ["/distribuidor/productos", "Mis productos"],
  ["/distribuidor/ordenes", "Órdenes"],
  ["/distribuidor/consultas", "Consultas"],
  ["/distribuidor/documentos", "Documentos"],
]

export const DistributorLayout = () => {
  const { user } = useAuth()
  const [distribuidor, setDistribuidor] = useState(undefined)

  useEffect(() => onSnapshot(doc(db, "distribuidores", user.uid), (s) => setDistribuidor(s.exists() ? { uid: s.id, ...s.data() } : null), (e) => { console.error(e); setDistribuidor(null) }), [user.uid])

  if (distribuidor === undefined) return <PageSpinner />
  if (distribuidor === null) return <div className="container py-4"><div className="alert alert-danger">No se encontró el registro de distribuidor de tu cuenta.</div></div>

  const aprobado = distribuidor.estado_aprobacion === "aprobado"
  return (
    <PanelLayout titulo={distribuidor.razon_social} enlaces={ENLACES}>
      {!aprobado && (
        <div className={`alert alert-${distribuidor.estado_aprobacion === "rechazado" ? "danger" : "warning"}`} role="status">
          {distribuidor.estado_aprobacion === "rechazado"
            ? "Tu solicitud fue rechazada. Revisa tus documentos y contacta al administrador."
            : "Tu cuenta está pendiente de aprobación. Podrás publicar productos cuando un administrador la apruebe."}
        </div>
      )}
      <Outlet context={{ distribuidor: { ...distribuidor, uid: user.uid }, aprobado }} />
    </PanelLayout>
  )
}
