// Reglas del diccionario de datos: tabla PRODUCTO (formulario del distribuidor)

export const MODALIDADES = { compra: "Solo compra", alquiler: "Solo alquiler", ambas: "Compra y alquiler" };
export const CONDICIONES = { nuevo: "Nuevo", reacondicionado: "Reacondicionado" };
export const ESTADOS_PRODUCTO = { activo: "Activo", inactivo: "Inactivo", suspendido: "Suspendido" };

export const emptyProduct = {
  nombre: "",
  descripcion: "",
  marca: "",
  modelo: "",
  id_categoria: "",
  condicion: "nuevo",
  modalidad: "compra",
  precio_venta: "",
  precio_alquiler_dia: "",
  precio_alquiler_semana: "",
  precio_alquiler_mes: "",
  stock: "",
  registro_sanitario: "",
  imagenes: "",
  estado: "activo",
};

const num = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

export const permiteVenta = (modalidad) => modalidad === "compra" || modalidad === "ambas";
export const permiteRenta = (modalidad) => modalidad === "alquiler" || modalidad === "ambas";

export function normalizeProduct(input) {
  const modalidad = ["compra", "alquiler", "ambas"].includes(input.modalidad) ? input.modalidad : "compra";
  const imagenes = Array.isArray(input.imagenes)
    ? input.imagenes
    : String(input.imagenes ?? "").split(/\r?\n/);
  return {
    nombre: String(input.nombre ?? "").trim(),
    descripcion: String(input.descripcion ?? "").trim(),
    marca: String(input.marca ?? "").trim(),
    modelo: String(input.modelo ?? "").trim(),
    id_categoria: String(input.id_categoria ?? ""),
    condicion: input.condicion === "reacondicionado" ? "reacondicionado" : "nuevo",
    modalidad,
    precio_venta: permiteVenta(modalidad) ? num(input.precio_venta) : null,
    precio_alquiler_dia: permiteRenta(modalidad) ? num(input.precio_alquiler_dia) : null,
    precio_alquiler_semana: permiteRenta(modalidad) ? num(input.precio_alquiler_semana) : null,
    precio_alquiler_mes: permiteRenta(modalidad) ? num(input.precio_alquiler_mes) : null,
    stock: num(input.stock),
    registro_sanitario: String(input.registro_sanitario ?? "").trim(),
    imagenes: imagenes.map((s) => s.trim()).filter(Boolean),
    estado: ["activo", "inactivo", "suspendido"].includes(input.estado) ? input.estado : "activo",
  };
}

const esUrl = (s) => /^https?:\/\/\S+$/i.test(s);

export function validateProduct(input) {
  const d = normalizeProduct(input);
  const errors = {};
  if (d.nombre.length < 3 || d.nombre.length > 120) errors.nombre = "El nombre debe tener entre 3 y 120 caracteres.";
  if (d.descripcion.length < 10 || d.descripcion.length > 1000) errors.descripcion = "La descripción debe tener entre 10 y 1000 caracteres.";
  if (!d.id_categoria) errors.id_categoria = "Seleccione una categoría.";
  if (d.stock === null || !Number.isInteger(d.stock) || d.stock < 0) errors.stock = "El stock debe ser un entero igual o mayor a 0.";

  if (permiteVenta(d.modalidad) && !(d.precio_venta > 0)) errors.precio_venta = "Indique un precio de venta mayor a 0.";
  if (permiteRenta(d.modalidad)) {
    const precios = [d.precio_alquiler_dia, d.precio_alquiler_semana, d.precio_alquiler_mes];
    if (!precios.some((p) => p > 0)) errors.precio_alquiler_dia = "Indique al menos un precio de alquiler (día, semana o mes).";
    precios.forEach((p, i) => {
      if (p !== null && !(p > 0)) errors[["precio_alquiler_dia", "precio_alquiler_semana", "precio_alquiler_mes"][i]] = "El precio debe ser mayor a 0.";
    });
  }
  if (d.imagenes.length > 5) errors.imagenes = "Máximo 5 imágenes.";
  else if (d.imagenes.some((u) => !esUrl(u))) errors.imagenes = "Cada imagen debe ser una URL que empiece con http:// o https://.";
  return { data: d, errors };
}

// Convierte el documento de Firestore en valores para el formulario
export function productToForm(p) {
  return {
    ...emptyProduct,
    ...Object.fromEntries(Object.keys(emptyProduct).map((k) => [k, p[k] ?? emptyProduct[k]])),
    imagenes: (p.imagenes ?? []).join("\n"),
  };
}
