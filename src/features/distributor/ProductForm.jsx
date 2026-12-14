import { CONDICIONES, ESTADOS_PRODUCTO, MODALIDADES, permiteRenta, permiteVenta } from "../../domain/product"

const Campo = ({ id, label, error, children, className = "col-md-6" }) => (
  <div className={className}>
    <label className="form-label" htmlFor={id}>{label}</label>
    {children}
    {error && <div className="invalid-feedback d-block">{error}</div>}
  </div>
)

export const ProductForm = ({ values, errors, onChange, onSubmit, onCancel, categorias, guardando, edicion, permitirEstadoSuspendido }) => {
  const input = (name, extra = {}) => ({ id: `p-${name}`, name, value: values[name], onChange, className: `form-control ${errors[name] ? "is-invalid" : ""}`, ...extra })
  return (
    <form className="card border-0 shadow-sm" onSubmit={onSubmit} noValidate>
      <div className="card-body row g-3">
        <Campo id="p-nombre" label="Nombre" error={errors.nombre}><input {...input("nombre", { maxLength: 120 })} /></Campo>
        <Campo id="p-id_categoria" label="Categoría" error={errors.id_categoria}>
          <select {...input("id_categoria")} className={`form-select ${errors.id_categoria ? "is-invalid" : ""}`}>
            <option value="">Seleccione</option>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Campo>
        <Campo id="p-descripcion" label="Descripción" error={errors.descripcion} className="col-12"><textarea {...input("descripcion", { rows: 3, maxLength: 1000 })} /></Campo>
        <Campo id="p-marca" label="Marca"><input {...input("marca")} /></Campo>
        <Campo id="p-modelo" label="Modelo"><input {...input("modelo")} /></Campo>
        <Campo id="p-condicion" label="Condición">
          <select {...input("condicion")} className="form-select">{Object.entries(CONDICIONES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </Campo>
        <Campo id="p-modalidad" label="Modalidad">
          <select {...input("modalidad")} className="form-select">{Object.entries(MODALIDADES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </Campo>
        {permiteVenta(values.modalidad) && <Campo id="p-precio_venta" label="Precio de venta (₡)" error={errors.precio_venta}><input {...input("precio_venta", { type: "number", min: "0", step: "any", inputMode: "decimal" })} /></Campo>}
        {permiteRenta(values.modalidad) && (
          <>
            <Campo id="p-precio_alquiler_dia" label="Alquiler por día (₡)" error={errors.precio_alquiler_dia} className="col-md-4"><input {...input("precio_alquiler_dia", { type: "number", min: "0", step: "any" })} /></Campo>
            <Campo id="p-precio_alquiler_semana" label="Alquiler por semana (₡)" error={errors.precio_alquiler_semana} className="col-md-4"><input {...input("precio_alquiler_semana", { type: "number", min: "0", step: "any" })} /></Campo>
            <Campo id="p-precio_alquiler_mes" label="Alquiler por mes (₡)" error={errors.precio_alquiler_mes} className="col-md-4"><input {...input("precio_alquiler_mes", { type: "number", min: "0", step: "any" })} /></Campo>
          </>
        )}
        <Campo id="p-stock" label="Stock (unidades)" error={errors.stock}><input {...input("stock", { type: "number", min: "0", step: "1" })} /></Campo>
        <Campo id="p-registro_sanitario" label="Registro sanitario"><input {...input("registro_sanitario")} /></Campo>
        <Campo id="p-imagenes" label="Imágenes (una URL por línea, máximo 5)" error={errors.imagenes} className="col-12"><textarea {...input("imagenes", { rows: 3, placeholder: "https://..." })} /></Campo>
        <Campo id="p-estado" label="Estado">
          <select {...input("estado")} className="form-select" disabled={permitirEstadoSuspendido}>
            {Object.entries(ESTADOS_PRODUCTO).filter(([k]) => k !== "suspendido" || permitirEstadoSuspendido).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {permitirEstadoSuspendido && <div className="form-text">Este producto fue suspendido por un administrador.</div>}
        </Campo>
      </div>
      <div className="card-footer bg-transparent d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" disabled={guardando}>{guardando ? "Guardando..." : edicion ? "Guardar cambios" : "Publicar producto"}</button>
      </div>
    </form>
  )
}
