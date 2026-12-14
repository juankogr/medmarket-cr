import { collection, doc, onSnapshot, query, serverTimestamp, updateDoc, where, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";

// Crea la referencia y los datos de una notificación (se escribe junto con la operación que la origina)
export function nuevaNotificacion({ id_usuario, tipo, titulo, mensaje, enlace = "" }) {
  return {
    ref: doc(collection(db, "notificaciones")),
    data: { id_usuario, tipo, titulo, mensaje, enlace, leida: false, fecha_envio: serverTimestamp() },
  };
}

export function subscribeNotificaciones(uid, onData, onError) {
  return onSnapshot(
    query(collection(db, "notificaciones"), where("id_usuario", "==", uid)),
    (snap) => {
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      lista.sort((a, b) => (b.fecha_envio?.toMillis?.() ?? Date.now()) - (a.fecha_envio?.toMillis?.() ?? Date.now()));
      onData(lista);
    },
    onError,
  );
}

export const marcarLeida = (id) => updateDoc(doc(db, "notificaciones", id), { leida: true });

export async function marcarTodasLeidas(lista) {
  const pendientes = lista.filter((n) => !n.leida).slice(0, 400);
  if (!pendientes.length) return;
  const batch = writeBatch(db);
  pendientes.forEach((n) => batch.update(doc(db, "notificaciones", n.id), { leida: true }));
  await batch.commit();
}
