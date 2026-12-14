import { useAuth } from "../../context/AuthContext"

const formatDate = (value) =>
  value?.toDate ? value.toDate().toLocaleString("es-CR", { dateStyle: "medium", timeStyle: "short" }) : "-"

export const AccountPage = () => {
  const { user, profile } = useAuth()

  return (
    <>
      <h1 className="h2 mb-4">Mi cuenta</h1>
      <div className="card border-0 shadow">
        <div className="card-body">
          {!profile ? (
            <p className="mb-0 text-body-secondary">Cargando perfil...</p>
          ) : (
            <dl className="row mb-0">
              <dt className="col-sm-3">Nombre</dt>
              <dd className="col-sm-9">{profile.nombre} {profile.apellidos}</dd>
              <dt className="col-sm-3">Correo</dt>
              <dd className="col-sm-9">{profile.correo}</dd>
              <dt className="col-sm-3">Teléfono</dt>
              <dd className="col-sm-9">{profile.telefono || "-"}</dd>
              <dt className="col-sm-3">Rol</dt>
              <dd className="col-sm-9"><span className="badge text-bg-primary">{profile.rol}</span></dd>
              <dt className="col-sm-3">Estado</dt>
              <dd className="col-sm-9">{profile.estado}</dd>
              <dt className="col-sm-3">Registro</dt>
              <dd className="col-sm-9">{formatDate(profile.fecha_registro)}</dd>
              <dt className="col-sm-3">UID</dt>
              <dd className="col-sm-9"><code>{user.uid}</code></dd>
            </dl>
          )}
        </div>
      </div>
    </>
  )
}
