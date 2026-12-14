import { collection, doc, documentId, getDoc, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const mapDocs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

export const subscribeProductosActivos = (onData, onError) =>
  onSnapshot(query(collection(db, "productos"), where("estado", "==", "activo")), (s) => onData(mapDocs(s)), onError);

export const subscribeCategorias = (onData, onError) =>
  onSnapshot(collection(db, "categorias"), (s) => onData(mapDocs(s)), onError);

export async function getProducto(id) {
  const snap = await getDoc(doc(db, "productos", id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Unidades ya reservadas por día para un producto en alquiler: { "2026-01-05": 2, ... }
export async function getOcupacion(idProducto, desdeKey, hastaKey) {
  const col = collection(db, "productos", idProducto, "dias_ocupados");
  const snap = await getDocs(query(col, where(documentId(), ">=", desdeKey), where(documentId(), "<=", hastaKey)));
  return Object.fromEntries(snap.docs.map((d) => [d.id, d.data().ocupadas ?? 0]));
}
