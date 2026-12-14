import { precioReferencia } from "./pricing";

export const PAGE_SIZE = 9;

export const ORDENES = {
  relevancia: "Relevancia",
  recientes: "Más recientes",
  precio_asc: "Precio: menor a mayor",
  precio_desc: "Precio: mayor a menor",
  nombre: "Nombre A-Z",
};

export const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export const FILTROS_VACIOS = {
  q: "", modalidad: "", categoria: "", condicion: "", proveedor: "", precio_max: "", disponibles: "", orden: "relevancia", pagina: 1,
};

export function filtrosDesdeParams(sp) {
  const f = { ...FILTROS_VACIOS };
  for (const key of Object.keys(FILTROS_VACIOS)) {
    const v = sp.get(key);
    if (v !== null && v !== "") f[key] = v;
  }
  f.pagina = Math.max(1, parseInt(f.pagina, 10) || 1);
  if (!ORDENES[f.orden]) f.orden = "relevancia";
  if (!["", "compra", "alquiler"].includes(f.modalidad)) f.modalidad = "";
  return f;
}

export function paramsDesdeFiltros(f) {
  const out = {};
  for (const [key, def] of Object.entries(FILTROS_VACIOS)) {
    if (f[key] !== def && f[key] !== "" && !(key === "pagina" && f[key] === 1)) out[key] = String(f[key]);
  }
  return out;
}

const textoBusqueda = (p) =>
  norm([p.nombre, p.marca, p.modelo, p.descripcion, p.nombre_categoria, p.nombre_distribuidor].join(" "));

export function filtrar(productos, f) {
  const q = norm(f.q);
  const max = Number(f.precio_max) || 0;
  return productos.filter((p) => {
    if (q && !q.split(/\s+/).every((t) => textoBusqueda(p).includes(t))) return false;
    if (f.modalidad === "compra" && p.modalidad === "alquiler") return false;
    if (f.modalidad === "alquiler" && p.modalidad === "compra") return false;
    if (f.categoria && p.id_categoria !== f.categoria) return false;
    if (f.condicion && p.condicion !== f.condicion) return false;
    if (f.proveedor && p.id_distribuidor !== f.proveedor) return false;
    if (f.disponibles && !(Number(p.stock) > 0)) return false;
    if (max && precioReferencia(p, f.modalidad) > max) return false;
    return true;
  });
}

const fechaMs = (p) => p.fecha_publicacion?.toMillis?.() ?? 0;

export function ordenar(productos, f) {
  const lista = [...productos];
  const ref = (p) => precioReferencia(p, f.modalidad);
  switch (f.orden) {
    case "precio_asc": return lista.sort((a, b) => ref(a) - ref(b));
    case "precio_desc": return lista.sort((a, b) => ref(b) - ref(a));
    case "nombre": return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    case "recientes": return lista.sort((a, b) => fechaMs(b) - fechaMs(a));
    default:
      // Relevancia: con stock primero, luego mejor calificados y más recientes
      return lista.sort(
        (a, b) =>
          Number(b.stock > 0) - Number(a.stock > 0) ||
          (b.rating_promedio || 0) - (a.rating_promedio || 0) ||
          fechaMs(b) - fechaMs(a),
      );
  }
}

export function paginar(lista, pagina, size = PAGE_SIZE) {
  const paginas = Math.max(1, Math.ceil(lista.length / size));
  const actual = Math.min(Math.max(1, pagina), paginas);
  return { items: lista.slice((actual - 1) * size, actual * size), pagina: actual, paginas, total: lista.length };
}

export const filtrosActivos = (f) =>
  ["q", "modalidad", "categoria", "condicion", "proveedor", "precio_max", "disponibles"].filter((k) => f[k] !== "").length;
