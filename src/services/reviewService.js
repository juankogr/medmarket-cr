import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { db } from "../lib/firebase";

export const subscribeCalificacionesProducto = (idProducto, onData, onError) =>
  onSnapshot(
    query(collection(db, "calificaciones"), where("id_producto", "==", idProducto)),
    (snap) => {
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      lista.sort((a, b) => (b.fecha?.toMillis?.() ?? Date.now()) - (a.fecha?.toMillis?.() ?? Date.now()));
      onData(lista);
    },
    onError,
  );

export const subscribeCalificacionesComprador = (uid, onData, onError) =>
  onSnapshot(
    query(collection(db, "calificaciones"), where("id_comprador", "==", uid)),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );

// Promedio nuevo al agregar una calificación (función pura)
export function nuevoPromedio(promedio, cantidad, puntuacion) {
  const total = (Number(promedio) || 0) * (Number(cantidad) || 0) + puntuacion;
  const n = (Number(cantidad) || 0) + 1;
  return { rating_promedio: Math.round((total / n) * 100) / 100, rating_cantidad: n };
}

export async function crearCalificacion({ orden, idProducto, comprador, puntuacion, comentario }) {
  const p = Number(puntuacion);
  if (!Number.isInteger(p) || p < 1 || p > 5) throw new Error("La puntuación debe ser de 1 a 5.");
  const texto = String(comentario ?? "").trim();
  if (texto.length > 500) throw new Error("El comentario no puede superar 500 caracteres.");
  if (orden.estado !== "entregada") throw new Error("Solo se puede calificar una orden entregada.");

  const calRef = doc(db, "calificaciones", `${orden.id}_${idProducto}`);
  const prodRef = doc(db, "productos", idProducto);
  await runTransaction(db, async (tx) => {
    const [calSnap, prodSnap] = await Promise.all([tx.get(calRef), tx.get(prodRef)]);
    if (calSnap.exists()) throw new Error("Ya calificaste este producto en esta orden.");
    tx.set(calRef, {
      id_orden: orden.id,
      id_producto: idProducto,
      id_comprador: comprador.uid,
      nombre_comprador: comprador.nombre,
      puntuacion: p,
      comentario: texto,
      fecha: serverTimestamp(),
    });
    if (prodSnap.exists() && prodSnap.data().estado === "activo") {
      const d = prodSnap.data();
      tx.update(prodRef, nuevoPromedio(d.rating_promedio, d.rating_cantidad, p));
    }
  });
}
