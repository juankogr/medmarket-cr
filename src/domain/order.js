export const ESTADOS_ORDEN = ["pendiente", "confirmada", "enviada", "entregada", "cancelada"];

export const ESTADO_BADGE = {
  pendiente: "warning",
  confirmada: "info",
  enviada: "primary",
  entregada: "success",
  cancelada: "danger",
  activo: "info",
  devuelto: "secondary",
  cancelado: "danger",
};

export const SIGUIENTE = { pendiente: "confirmada", confirmada: "enviada", enviada: "entregada" };

export const siguienteEstado = (estado) => SIGUIENTE[estado] ?? null;
export const puedeCancelar = (estado) => ["pendiente", "confirmada", "enviada"].includes(estado);

export const formatNumeroOrden = (anio, n) => `MM-${anio}-${String(n).padStart(6, "0")}`;

// Una orden por distribuidor y tipo (compra o alquiler), como pide el diccionario de datos
export function agruparLineas(lineas) {
  const grupos = new Map();
  for (const l of lineas) {
    const clave = `${l.producto.id_distribuidor}|${l.modo}`;
    if (!grupos.has(clave)) {
      grupos.set(clave, {
        id_distribuidor: l.producto.id_distribuidor,
        nombre_distribuidor: l.producto.nombre_distribuidor,
        tipo_orden: l.modo,
        lineas: [],
      });
    }
    grupos.get(clave).lineas.push(l);
  }
  return [...grupos.values()];
}

export const totalGrupo = (grupo) => grupo.lineas.reduce((s, l) => s + l.subtotal, 0);
