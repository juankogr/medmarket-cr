import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import { PRODUCTOS_DEMO } from "../data/demo";

const col = collection(db, "productos");

export const subscribeMisProductos = (uid, onData, onError) =>
  onSnapshot(
    query(col, where("id_distribuidor", "==", uid)),
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))),
    onError,
  );

export const subscribeTodosProductos = (onData, onError) =>
  onSnapshot(col, (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);

const conRelaciones = (data, { distribuidor, categoria }) => ({
  ...data,
  id_distribuidor: distribuidor.uid,
  nombre_distribuidor: distribuidor.razon_social,
  nombre_categoria: categoria?.nombre ?? "",
});

export const crearProducto = (data, ctx) =>
  addDoc(col, {
    ...conRelaciones(data, ctx),
    rating_promedio: 0,
    rating_cantidad: 0,
    fecha_publicacion: serverTimestamp(),
    fecha_actualizacion: serverTimestamp(),
  });

export const actualizarProducto = (id, data, ctx) =>
  updateDoc(doc(db, "productos", id), { ...conRelaciones(data, ctx), fecha_actualizacion: serverTimestamp() });

export const eliminarProducto = (id) => deleteDoc(doc(db, "productos", id));

// Productos de ejemplo del prototipo (ids fijos: pulsar dos veces no duplica)
export async function cargarProductosDemo({ distribuidor, categorias }) {
  const porId = Object.fromEntries(categorias.map((c) => [c.id, c]));
  const batch = writeBatch(db);
  PRODUCTOS_DEMO.forEach((p, i) => {
    batch.set(doc(db, "productos", `demo-${i + 1}-${distribuidor.uid}`), {
      precio_venta: null, precio_alquiler_dia: null, precio_alquiler_semana: null, precio_alquiler_mes: null,
      ...p,
      estado: "activo",
      ...conRelaciones({}, { distribuidor, categoria: porId[p.id_categoria] }),
      rating_promedio: 0,
      rating_cantidad: 0,
      fecha_publicacion: serverTimestamp(),
      fecha_actualizacion: serverTimestamp(),
    });
  });
  await batch.commit();
}
