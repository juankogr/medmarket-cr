import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db } from "../lib/firebase";

export const subscribeFavoritos = (uid, onData, onError) =>
  onSnapshot(
    query(collection(db, "favoritos"), where("id_usuario", "==", uid)),
    (snap) => onData(snap.docs.map((d) => d.data().id_producto)),
    onError,
  );

export const agregarFavorito = (uid, idProducto) =>
  setDoc(doc(db, "favoritos", `${uid}_${idProducto}`), { id_usuario: uid, id_producto: idProducto, fecha_agregado: serverTimestamp() });

export const quitarFavorito = (uid, idProducto) => deleteDoc(doc(db, "favoritos", `${uid}_${idProducto}`));
