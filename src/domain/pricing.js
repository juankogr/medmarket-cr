import { addDaysKey, isValidKey, todayKey } from "./dates";

export const PERIODOS = {
  dia: { label: "Por día", unidad: "día", unidades: "días", dias: 1, campo: "precio_alquiler_dia" },
  semana: { label: "Por semana", unidad: "semana", unidades: "semanas", dias: 7, campo: "precio_alquiler_semana" },
  mes: { label: "Por mes", unidad: "mes", unidades: "meses", dias: 30, campo: "precio_alquiler_mes" },
};

export const MAX_DIAS_ALQUILER = 90;
export const MAX_PERIODOS = 12;

export const periodosDisponibles = (p) => Object.keys(PERIODOS).filter((k) => Number(p?.[PERIODOS[k].campo]) > 0);

export const permiteCompra = (p) => Boolean(p) && p.modalidad !== "alquiler" && Number(p.precio_venta) > 0;

export const permiteAlquiler = (p) => Boolean(p) && p.modalidad !== "compra" && periodosDisponibles(p).length > 0;

export const diasDeAlquiler = (periodo, cantidadPeriodos) => (PERIODOS[periodo]?.dias ?? 0) * Number(cantidadPeriodos);

// Precio por unidad de la línea (compra: precio de venta; alquiler: precio del período x períodos)
export function precioUnitario(producto, item) {
  if (item.modo === "compra") return Number(producto.precio_venta) || 0;
  const campo = PERIODOS[item.periodo]?.campo;
  return (Number(producto[campo]) || 0) * Number(item.cantidad_periodos || 0);
}

export const subtotalLinea = (producto, item) => precioUnitario(producto, item) * Number(item.cantidad || 0);

// Devuelve un texto con el problema o null si la línea es válida para el producto
export function validarLinea(producto, item) {
  if (!producto || producto.estado !== "activo") return "Este producto ya no está disponible.";
  const cantidad = Number(item.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1) return "La cantidad debe ser un entero mayor a 0.";

  if (item.modo === "compra") {
    if (!permiteCompra(producto)) return "Este producto no se vende, solo se alquila.";
    if (cantidad > Number(producto.stock)) return `Solo hay ${producto.stock} unidades disponibles.`;
    return null;
  }

  if (item.modo !== "alquiler") return "Modo de compra desconocido.";
  if (!permiteAlquiler(producto)) return "Este producto no se alquila.";
  if (!periodosDisponibles(producto).includes(item.periodo)) return "El período elegido no está disponible para este producto.";
  const n = Number(item.cantidad_periodos);
  if (!Number.isInteger(n) || n < 1 || n > MAX_PERIODOS) return `Indique entre 1 y ${MAX_PERIODOS} períodos.`;
  const dias = diasDeAlquiler(item.periodo, n);
  if (dias > MAX_DIAS_ALQUILER) return `El alquiler no puede superar ${MAX_DIAS_ALQUILER} días.`;
  if (!isValidKey(item.fecha_inicio)) return "Indique la fecha de inicio del alquiler.";
  if (item.fecha_inicio < todayKey()) return "La fecha de inicio no puede estar en el pasado.";
  if (cantidad > Number(producto.stock)) return `Solo hay ${producto.stock} unidades para alquilar.`;
  return null;
}

export const fechaFinAlquiler = (item) => addDaysKey(item.fecha_inicio, diasDeAlquiler(item.periodo, item.cantidad_periodos) - 1);

// Precio de referencia para ordenar y filtrar
export function precioReferencia(p, modalidad = "") {
  const dia = Number(p.precio_alquiler_dia) || 0;
  const semana = (Number(p.precio_alquiler_semana) || 0) / 7;
  const mes = (Number(p.precio_alquiler_mes) || 0) / 30;
  const alquiler = [dia, semana, mes].filter((x) => x > 0).sort((a, b) => a - b)[0] || 0;
  if (modalidad === "alquiler") return alquiler;
  return Number(p.precio_venta) || alquiler;
}
