import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { rangeKeys } from "../domain/dates";
import {
  diasDeAlquiler,
  fechaFinAlquiler,
  precioUnitario,
  subtotalLinea,
  validarLinea,
} from "../domain/pricing";
import {
  agruparLineas,
  formatNumeroOrden,
  puedeCancelar,
  siguienteEstado,
  totalGrupo,
} from "../domain/order";
import { nuevaNotificacion } from "./notificacionService";

const MAX_ESCRITURAS_DIAS = 350;

const fechaMs = (o) => o.fecha_creacion?.toMillis?.() ?? Date.now();
const mapOrdenes = (snap) =>
  snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => fechaMs(b) - fechaMs(a));

export const subscribeOrdenesDe = (campo, uid, onData, onError) =>
  onSnapshot(
    query(collection(db, "ordenes"), where(campo, "==", uid)),
    (s) => onData(mapOrdenes(s)),
    onError,
  );

export const subscribeTodasOrdenes = (onData, onError) =>
  onSnapshot(collection(db, "ordenes"), (s) => onData(mapOrdenes(s)), onError);

export const subscribeOrden = (id, onData, onError) =>
  onSnapshot(
    doc(db, "ordenes", id),
    (s) => onData(s.exists() ? { id: s.id, ...s.data() } : null),
    onError,
  );

export const subscribeHistorial = (id, onData, onError) =>
  onSnapshot(
    collection(db, "ordenes", id, "historial"),
    (s) =>
      onData(
        s.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort(
            (a, b) =>
              (a.fecha?.toMillis?.() ?? Date.now()) -
              (b.fecha?.toMillis?.() ?? Date.now()),
          ),
      ),
    onError,
  );

// Crea las órdenes del carrito en UNA transacción: valida con datos frescos, descuenta stock,
// reserva los días de alquiler y numera las órdenes. Si algo falla no se guarda nada.
export async function crearOrdenes({ comprador, lineas, entrega }) {
  if (!lineas.length) throw new Error("El carrito está vacío.");
  const anio = new Date().getFullYear();

  return runTransaction(db, async (tx) => {
    const contadorRef = doc(db, "contadores", "ordenes");
    const idsProductos = [...new Set(lineas.map((l) => l.id_producto))];

    // Días a reservar por producto y fecha
    const dias = new Map();
    for (const l of lineas.filter((x) => x.modo === "alquiler")) {
      const total = diasDeAlquiler(l.periodo, l.cantidad_periodos);
      for (const key of rangeKeys(l.fecha_inicio, total)) {
        const k = `${l.id_producto}|${key}`;
        dias.set(k, {
          id_producto: l.id_producto,
          key,
          cantidad: (dias.get(k)?.cantidad ?? 0) + l.cantidad,
        });
      }
    }
    if (dias.size > MAX_ESCRITURAS_DIAS)
      throw new Error(
        "El carrito tiene demasiados días de alquiler. Divida el pedido en dos.",
      );

    // 1) Todas las lecturas primero
    const [contadorSnap, ...resto] = await Promise.all([
      tx.get(contadorRef),
      ...idsProductos.map((id) => tx.get(doc(db, "productos", id))),
      ...[...dias.values()].map((d) =>
        tx.get(doc(db, "productos", d.id_producto, "dias_ocupados", d.key)),
      ),
    ]);
    const prodSnaps = resto.slice(0, idsProductos.length);
    const diasSnaps = resto.slice(idsProductos.length);

    const productos = {};
    prodSnaps.forEach((s) => {
      if (s.exists()) productos[s.id] = { id: s.id, ...s.data() };
    });

    // 2) Validación con datos frescos
    for (const l of lineas) {
      const error = validarLinea(productos[l.id_producto], l);
      if (error)
        throw new Error(
          `${productos[l.id_producto]?.nombre ?? "Un producto"}: ${error}`,
        );
    }
    const stockFinal = {};
    for (const id of idsProductos) {
      const vendido = lineas
        .filter((l) => l.id_producto === id && l.modo === "compra")
        .reduce((s, l) => s + l.cantidad, 0);
      if (vendido > productos[id].stock)
        throw new Error(
          `${productos[id].nombre}: solo hay ${productos[id].stock} unidades.`,
        );
      stockFinal[id] = productos[id].stock - vendido;
    }
    const diasNuevos = [...dias.values()].map((d, i) => {
      const actuales = diasSnaps[i].exists()
        ? (diasSnaps[i].data().ocupadas ?? 0)
        : 0;
      const nuevo = actuales + d.cantidad;
      if (nuevo > stockFinal[d.id_producto]) {
        throw new Error(
          `${productos[d.id_producto].nombre}: no hay unidades suficientes para el ${d.key}.`,
        );
      }
      return { ...d, nuevo };
    });

    // 3) Escrituras
    let ultimo = contadorSnap.exists() ? (contadorSnap.data().ultimo ?? 0) : 0;
    const ordenesCreadas = [];

    // Los precios se calculan aquí con los datos frescos de Firestore, no con lo que envía el navegador
    const lineasConPrecio = lineas.map((l) => {
      const p = productos[l.id_producto];
      return {
        ...l,
        producto: p,
        precio_unitario: precioUnitario(p, l),
        subtotal: subtotalLinea(p, l),
      };
    });

    for (const grupo of agruparLineas(lineasConPrecio)) {
      ultimo += 1;
      const numero = formatNumeroOrden(anio, ultimo);
      const ordenRef = doc(collection(db, "ordenes"));
      const detalle = grupo.lineas.map((l) => {
        const p = productos[l.id_producto];
        const item = {
          id_producto: p.id,
          nombre_producto: p.nombre,
          imagen: p.imagenes?.[0] ?? "",
          modo: l.modo,
          cantidad: l.cantidad,
          precio_unitario: l.precio_unitario,
          subtotal: l.subtotal,
        };
        if (l.modo === "alquiler") {
          item.alquiler = {
            periodo: l.periodo,
            cantidad_periodos: l.cantidad_periodos,
            fecha_inicio: l.fecha_inicio,
            fecha_fin: fechaFinAlquiler(l),
            dias: diasDeAlquiler(l.periodo, l.cantidad_periodos),
            estado: "pendiente",
          };
        }
        return item;
      });
      const total = totalGrupo({
        lineas: grupo.lineas.map((l) => ({ ...l, subtotal: l.subtotal })),
      });

      tx.set(ordenRef, {
        numero_orden: numero,
        id_comprador: comprador.uid,
        nombre_comprador: comprador.nombre,
        correo_comprador: comprador.correo,
        id_distribuidor: grupo.id_distribuidor,
        nombre_distribuidor: grupo.nombre_distribuidor,
        tipo_orden: grupo.tipo_orden,
        estado: "pendiente",
        total,
        metodo_pago: entrega.metodo_pago,
        direccion_entrega: entrega.direccion_entrega,
        provincia: entrega.provincia,
        telefono_contacto: entrega.telefono_contacto,
        notas: entrega.notas ?? "",
        detalle,
        fecha_creacion: serverTimestamp(),
        fecha_actualizacion: serverTimestamp(),
      });
      tx.set(doc(collection(db, "ordenes", ordenRef.id, "historial")), {
        estado: "pendiente",
        comentario: "Orden creada por el comprador.",
        id_usuario: comprador.uid,
        fecha: serverTimestamp(),
      });
      const n = nuevaNotificacion({
        id_usuario: grupo.id_distribuidor,
        tipo: "orden_nueva",
        titulo: "Nueva orden recibida",
        mensaje: `${comprador.nombre} creó la orden ${numero}.`,
        enlace: `/distribuidor/ordenes/${ordenRef.id}`,
      });
      tx.set(n.ref, n.data);
      ordenesCreadas.push({ id: ordenRef.id, numero_orden: numero });
    }

    for (const id of idsProductos) {
      if (stockFinal[id] !== productos[id].stock) {
        tx.update(doc(db, "productos", id), {
          stock: stockFinal[id],
          fecha_actualizacion: serverTimestamp(),
        });
      }
    }
    for (const d of diasNuevos) {
      tx.set(doc(db, "productos", d.id_producto, "dias_ocupados", d.key), {
        id_producto: d.id_producto,
        ocupadas: d.nuevo,
      });
    }
    tx.set(contadorRef, { ultimo });
    return ordenesCreadas;
  });
}

// El distribuidor avanza o cancela la orden. Cancelar devuelve el stock y libera los días reservados.
export async function cambiarEstadoOrden({
  ordenId,
  nuevoEstado,
  comentario,
  usuario,
}) {
  return runTransaction(db, async (tx) => {
    const ordenRef = doc(db, "ordenes", ordenId);
    const ordenSnap = await tx.get(ordenRef);
    if (!ordenSnap.exists()) throw new Error("La orden no existe.");
    const orden = ordenSnap.data();
    if (orden.id_distribuidor !== usuario.uid)
      throw new Error(
        "Solo el distribuidor de la orden puede cambiar su estado.",
      );

    const permitido =
      nuevoEstado === "cancelada"
        ? puedeCancelar(orden.estado)
        : siguienteEstado(orden.estado) === nuevoEstado;
    if (!permitido)
      throw new Error(
        `No se puede pasar de "${orden.estado}" a "${nuevoEstado}".`,
      );

    let detalle = orden.detalle;
    const lecturas = [];
    if (nuevoEstado === "cancelada") {
      for (const l of detalle) {
        if (l.modo === "compra") {
          lecturas.push({
            tipo: "stock",
            ref: doc(db, "productos", l.id_producto),
            cantidad: l.cantidad,
          });
        } else {
          for (const key of rangeKeys(
            l.alquiler.fecha_inicio,
            l.alquiler.dias,
          )) {
            lecturas.push({
              tipo: "dia",
              ref: doc(db, "productos", l.id_producto, "dias_ocupados", key),
              cantidad: l.cantidad,
              id_producto: l.id_producto,
            });
          }
        }
      }
    }
    const snaps = await Promise.all(lecturas.map((x) => tx.get(x.ref)));

    lecturas.forEach((x, i) => {
      if (!snaps[i].exists()) return;
      if (x.tipo === "stock") {
        tx.update(x.ref, {
          stock: (snaps[i].data().stock ?? 0) + x.cantidad,
          fecha_actualizacion: serverTimestamp(),
        });
      } else {
        tx.set(x.ref, {
          id_producto: x.id_producto,
          ocupadas: Math.max(0, (snaps[i].data().ocupadas ?? 0) - x.cantidad),
        });
      }
    });

    if (nuevoEstado === "cancelada") {
      detalle = detalle.map((l) =>
        l.alquiler
          ? { ...l, alquiler: { ...l.alquiler, estado: "cancelado" } }
          : l,
      );
    } else if (nuevoEstado === "entregada") {
      detalle = detalle.map((l) =>
        l.alquiler
          ? { ...l, alquiler: { ...l.alquiler, estado: "activo" } }
          : l,
      );
    }

    tx.update(ordenRef, {
      estado: nuevoEstado,
      detalle,
      fecha_actualizacion: serverTimestamp(),
    });
    tx.set(doc(collection(db, "ordenes", ordenId, "historial")), {
      estado: nuevoEstado,
      comentario:
        String(comentario ?? "").trim() ||
        `Estado actualizado a ${nuevoEstado}.`,
      id_usuario: usuario.uid,
      fecha: serverTimestamp(),
    });
    const n = nuevaNotificacion({
      id_usuario: orden.id_comprador,
      tipo: "estado_orden",
      titulo: `Orden ${orden.numero_orden}: ${nuevoEstado}`,
      mensaje: `${orden.nombre_distribuidor} actualizó el estado de tu orden a "${nuevoEstado}".`,
      enlace: `/ordenes/${ordenId}`,
    });
    tx.set(n.ref, n.data);
  });
}

// Registra la devolución de un equipo alquilado (orden ya entregada)
export async function registrarDevolucion({ ordenId, indice, usuario }) {
  return runTransaction(db, async (tx) => {
    const ordenRef = doc(db, "ordenes", ordenId);
    const snap = await tx.get(ordenRef);
    if (!snap.exists()) throw new Error("La orden no existe.");
    const orden = snap.data();
    if (orden.id_distribuidor !== usuario.uid)
      throw new Error("No tiene permiso sobre esta orden.");
    const linea = orden.detalle[indice];
    if (orden.estado !== "entregada" || linea?.alquiler?.estado !== "activo")
      throw new Error("Este alquiler no está activo.");
    const detalle = orden.detalle.map((l, i) =>
      i === indice
        ? { ...l, alquiler: { ...l.alquiler, estado: "devuelto" } }
        : l,
    );
    tx.update(ordenRef, { detalle, fecha_actualizacion: serverTimestamp() });
    tx.set(doc(collection(db, "ordenes", ordenId, "historial")), {
      estado: "entregada",
      comentario: `Devolución registrada: ${linea.nombre_producto}.`,
      id_usuario: usuario.uid,
      fecha: serverTimestamp(),
    });
  });
}
