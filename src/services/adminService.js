import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import { CATEGORIAS_DEMO } from "../data/demo";
import { nuevaNotificacion } from "./notificacionService";

const lista = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export const subscribeDistribuidores = (onData, onError) =>
  onSnapshot(collection(db, "distribuidores"), (s) => onData(lista(s)), onError);

export const subscribeUsuarios = (onData, onError) =>
  onSnapshot(collection(db, "usuarios"), (s) => onData(lista(s)), onError);

export async function resolverDistribuidor(uid, decision, admin) {
  if (!["aprobado", "rechazado"].includes(decision)) throw new Error("Decisión no válida.");
  const batch = writeBatch(db);
  batch.update(doc(db, "distribuidores", uid), {
    estado_aprobacion: decision,
    id_admin_aprobador: admin.uid,
    fecha_aprobacion: serverTimestamp(),
  });
  const n = nuevaNotificacion({
    id_usuario: uid,
    tipo: "distribuidor_" + decision,
    titulo: decision === "aprobado" ? "Tu cuenta de distribuidor fue aprobada" : "Tu solicitud de distribuidor fue rechazada",
    mensaje: decision === "aprobado" ? "Ya puedes publicar productos." : "Revisa tus documentos y contacta al administrador.",
    enlace: "/distribuidor/productos",
  });
  batch.set(n.ref, n.data);
  await batch.commit();
}

export const cambiarEstadoUsuario = (uid, estado) => updateDoc(doc(db, "usuarios", uid), { estado });

export const guardarCategoria = (id, { nombre, descripcion, icono, estado }) =>
  setDoc(doc(db, "categorias", id), { nombre, descripcion, icono, estado }, { merge: true });

export const eliminarCategoria = (id) => deleteDoc(doc(db, "categorias", id));

export const cambiarEstadoProducto = (id, estado) => updateDoc(doc(db, "productos", id), { estado, fecha_actualizacion: serverTimestamp() });

export async function cargarCategoriasDemo() {
  const batch = writeBatch(db);
  CATEGORIAS_DEMO.forEach(({ id, ...c }) => batch.set(doc(db, "categorias", id), { ...c, estado: "activa" }, { merge: true }));
  await batch.commit();
}
