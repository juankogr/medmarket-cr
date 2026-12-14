import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "../lib/firebase";

export const TIPOS_DOCUMENTO = ["Cédula jurídica", "Permiso sanitario", "Registro de proveedor", "Otro"];

const fechaMs = (d) => d.fecha_subida?.toMillis?.() ?? Date.now();

export const subscribeDocumentosDe = (uid, onData, onError) =>
  onSnapshot(
    query(collection(db, "documentos_distribuidor"), where("id_distribuidor", "==", uid)),
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => fechaMs(b) - fechaMs(a))),
    onError,
  );

export const subscribeTodosDocumentos = (onData, onError) =>
  onSnapshot(
    collection(db, "documentos_distribuidor"),
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => fechaMs(b) - fechaMs(a))),
    onError,
  );

export function agregarDocumento(uid, { tipo_documento, url_archivo }) {
  if (!TIPOS_DOCUMENTO.includes(tipo_documento)) throw new Error("Seleccione el tipo de documento.");
  if (!/^https?:\/\/\S+$/i.test(String(url_archivo ?? "").trim())) throw new Error("Ingrese un enlace válido (http:// o https://).");
  return addDoc(collection(db, "documentos_distribuidor"), {
    id_distribuidor: uid,
    tipo_documento,
    url_archivo: url_archivo.trim(),
    estado_revision: "pendiente",
    fecha_subida: serverTimestamp(),
  });
}

export const eliminarDocumento = (id) => deleteDoc(doc(db, "documentos_distribuidor", id));

export const revisarDocumento = (id, estado_revision) => updateDoc(doc(db, "documentos_distribuidor", id), { estado_revision });
