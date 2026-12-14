import { PERIODOS } from "../domain/pricing"
import { formatKey } from "../domain/dates"

// Texto de detalle de una línea de carrito u orden
export const LineaDescripcion = ({ linea }) => {
  if (linea.modo !== "alquiler") return <span className="small text-body-secondary">Compra</span>
  const a = linea.alquiler ?? linea
  const fin = linea.alquiler?.fecha_fin
  return (
    <span className="small text-body-secondary">
      Alquiler: {a.cantidad_periodos} {a.cantidad_periodos === 1 ? PERIODOS[a.periodo]?.unidad : PERIODOS[a.periodo]?.unidades}
      {" "}desde {formatKey(a.fecha_inicio)}{fin ? ` hasta ${formatKey(fin)}` : ""}
    </span>
  )
}
