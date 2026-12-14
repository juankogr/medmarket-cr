import { collection, doc, onSnapshot, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { db } from "../lib/firebase";
import { nuevaNotificacion } from "./notificacionService";

const sortRecientes = (lista) =>
  lista.sort((a, b) => (b.fecha_consulta?.toMillis?.() ?? Date.now()) - (a.fecha_consulta?.toMillis?.() ?? Date.now()));

export const subscribeConsultas = (campo, uid, onData, onError) =>
  onSnapshot(
    query(collection(db, "consultas"), where(campo, "==", uid)),
    (snap) => onData(sortRecientes(snap.docs.map((d) => ({ id: d.id, ...d.data() })))),
    onError,
  );

export async function crearConsulta({ producto, comprador, pregunta }) {
  const texto = String(pregunta ?? "").trim();
  if (texto.length < 5 || texto.length > 500) throw new Error("La pregunta debe tener entre 5 y 500 caracteres.");
  const batch = writeBatch(db);
  const ref = doc(collection(db, "consultas"));
  batch.set(ref, {
    id_producto: producto.id,
    nombre_producto: producto.nombre,
    id_comprador: comprador.uid,
    nombre_comprador: comprador.nombre,
    id_distribuidor: producto.id_distribuidor,
    pregunta: texto,
    respuesta: null,
    estado: "pendiente",
    fecha_consulta: serverTimestamp(),
    fecha_respuesta: null,
  });
  const n = nuevaNotificacion({
    id_usuario: producto.id_distribuidor,
    tipo: "consulta_nueva",
    titulo: "Nueva consulta sobre un producto",
    mensaje: `${comprador.nombre} preguntó sobre ${producto.nombre}.`,
    enlace: "/distribuidor/consultas",
  });
  batch.set(n.ref, n.data);
  await batch.commit();
}

export async function responderConsulta(consulta, respuesta) {
  const texto = String(respuesta ?? "").trim();
  if (texto.length < 2 || texto.length > 800) throw new Error("La respuesta debe tener entre 2 y 800 caracteres.");
  const batch = writeBatch(db);
  batch.update(doc(db, "consultas", consulta.id), { respuesta: texto, estado: "respondida", fecha_respuesta: serverTimestamp() });
  const n = nuevaNotificacion({
    id_usuario: consulta.id_comprador,
    tipo: "consulta_respondida",
    titulo: "Respondieron tu consulta",
    mensaje: `Hay una respuesta sobre ${consulta.nombre_producto}.`,
    enlace: "/consultas",
  });
  batch.set(n.ref, n.data);
  await batch.commit();
}
