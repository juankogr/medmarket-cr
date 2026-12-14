import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

// Login
export const login = async (correo, password) => {
  const credential = await signInWithEmailAndPassword(auth, correo.trim(), password);
  return credential.user;
};

// Registro: crea la cuenta en Authentication y los documentos en Firestore
export const register = async (data) => {
  const credential = await createUserWithEmailAndPassword(auth, data.correo, data.password);
  const { user } = credential;

  try {
    const batch = writeBatch(db);

    batch.set(doc(db, "usuarios", user.uid), {
      nombre: data.nombre,
      apellidos: data.apellidos,
      correo: data.correo,
      telefono: data.telefono || null,
      rol: data.rol,
      estado: "activo",
      fecha_registro: serverTimestamp(),
    });

    if (data.rol === "distribuidor") {
      batch.set(doc(db, "distribuidores", user.uid), {
        id_usuario: user.uid,
        razon_social: data.razon_social,
        cedula_juridica: data.cedula_juridica,
        direccion: data.direccion,
        provincia: data.provincia,
        estado_aprobacion: "pendiente",
        id_admin_aprobador: null,
        fecha_aprobacion: null,
      });
    }

    await batch.commit();
    await updateProfile(user, { displayName: `${data.nombre} ${data.apellidos}` });
  } catch (error) {
    // Si falla la escritura en Firestore no dejamos una cuenta sin perfil
    await deleteUser(user).catch(() => {});
    throw error;
  }

  return user;
};

// Recuperar contraseña
export const resetPassword = (correo) => sendPasswordResetEmail(auth, correo.trim());

// Logout
export const logout = () => signOut(auth);

// Mensajes en español para los errores de Firebase Authentication
export const authErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos.";
    case "auth/too-many-requests":
      return "Demasiados intentos. Espere unos minutos e intente de nuevo.";
    case "auth/email-already-in-use":
      return "Ya existe una cuenta con ese correo.";
    case "auth/weak-password":
      return "La contraseña es demasiado débil.";
    case "auth/invalid-email":
      return "El correo no tiene un formato válido.";
    case "auth/network-request-failed":
      return "Sin conexión. Revise su internet e intente de nuevo.";
    case "permission-denied":
      return "No tiene permiso para realizar esta operación. Revise las reglas de Firestore.";
    default:
      return "No fue posible completar la operación.";
  }
};
