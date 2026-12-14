import { PERIODOS, periodosDisponibles, permiteAlquiler, permiteCompra } from "../domain/pricing";
import { crc } from "../lib/format";

// Muestra el/los precios del producto según su modalidad
export const PrecioProducto = ({ producto, grande = false }) => {
  const cls = grande ? "fs-3 fw-bold" : "fw-bold";
  return (
    <div>
      {permiteCompra(producto) && (
        <div className={cls}>{crc(producto.precio_venta)}</div>
      )}
      {permiteAlquiler(producto) && (
        <div className={permiteCompra(producto) ? "small text-body-secondary" : cls}>
          {periodosDisponibles(producto).map((k, i) => (
            <span key={k}>
              {i > 0 && " · "}
              {crc(producto[PERIODOS[k].campo])}
              <span className={grande ? "" : "small fw-normal"}> / {PERIODOS[k].unidad}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
