import { precioUnitario, subtotalLinea, validarLinea } from "./pricing";

export const itemKey = (i) =>
  i.modo === "compra"
    ? `${i.id_producto}|compra`
    : `${i.id_producto}|alquiler|${i.periodo}|${i.cantidad_periodos}|${i.fecha_inicio}`;

export function addItem(items, item) {
  const key = itemKey(item);
  const found = items.find((i) => itemKey(i) === key);
  if (found) {
    return items.map((i) => (itemKey(i) === key ? { ...i, cantidad: i.cantidad + item.cantidad } : i));
  }
  return [...items, { ...item }];
}

export const setCantidad = (items, key, cantidad) =>
  items.map((i) => (itemKey(i) === key ? { ...i, cantidad: Math.max(1, Math.floor(Number(cantidad) || 1)) } : i));

export const removeItem = (items, key) => items.filter((i) => itemKey(i) !== key);

// Descarta datos corruptos que pudieran venir de localStorage
export function sanearItems(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((i) => i && typeof i.id_producto === "string" && (i.modo === "compra" || i.modo === "alquiler"))
    .map((i) => ({
      id_producto: i.id_producto,
      modo: i.modo,
      cantidad: Math.max(1, Math.floor(Number(i.cantidad) || 1)),
      ...(i.modo === "alquiler"
        ? { periodo: i.periodo, cantidad_periodos: Number(i.cantidad_periodos) || 1, fecha_inicio: i.fecha_inicio }
        : {}),
    }));
}

// Une los ítems con los datos actuales del catálogo (precios siempre vigentes)
export function resolverCarrito(items, productosPorId) {
  return items.map((item) => {
    const producto = productosPorId[item.id_producto] ?? null;
    const error = validarLinea(producto, item);
    return {
      ...item,
      key: itemKey(item),
      producto,
      error,
      precio_unitario: producto ? precioUnitario(producto, item) : 0,
      subtotal: producto && !error ? subtotalLinea(producto, item) : 0,
    };
  });
}

export const totales = (lineas) => ({
  articulos: lineas.reduce((s, l) => s + (l.error ? 0 : l.cantidad), 0),
  total: lineas.reduce((s, l) => s + l.subtotal, 0),
  invalidas: lineas.filter((l) => l.error).length,
});
