import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addItem, removeItem, resolverCarrito, sanearItems, setCantidad, totales } from "../domain/cart";
import { useAuth } from "./AuthContext";
import { useCatalog } from "./CatalogContext";

const CartContext = createContext(null);
const CLAVE_INVITADO = "mm_cart";

const claveDe = (uid) => (uid ? `mm_cart_${uid}` : CLAVE_INVITADO);

const leer = (clave) => {
  try {
    return sanearItems(JSON.parse(localStorage.getItem(clave) ?? "[]"));
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const { porId, loading } = useCatalog();
  const clave = claveDe(user?.uid);
  const [carrito, setCarrito] = useState(() => ({ clave, items: leer(clave) }));

  let items = carrito.items;
  if (carrito.clave !== clave) {
    items = user ? leer(CLAVE_INVITADO).reduce((lista, item) => addItem(lista, item), leer(clave)) : leer(clave);
    setCarrito({ clave, items });
  }

  useEffect(() => {
    try {
      localStorage.setItem(carrito.clave, JSON.stringify(carrito.items));
      if (carrito.clave !== CLAVE_INVITADO) localStorage.removeItem(CLAVE_INVITADO);
    } catch {
      /* sin almacenamiento disponible: el carrito vive solo en memoria */
    }
  }, [carrito]);

  const actualizar = useCallback((cambio) => setCarrito((prev) => ({ clave: prev.clave, items: cambio(prev.items) })), []);
  const agregar = useCallback((item) => actualizar((prev) => addItem(prev, item)), [actualizar]);
  const cambiarCantidad = useCallback((key, n) => actualizar((prev) => setCantidad(prev, key, n)), [actualizar]);
  const quitar = useCallback((key) => actualizar((prev) => removeItem(prev, key)), [actualizar]);
  const vaciar = useCallback(() => actualizar(() => []), [actualizar]);

  const value = useMemo(() => {
    // Mientras carga el catálogo no se marcan líneas como no disponibles
    const lineas = loading ? [] : resolverCarrito(items, porId);
    return { items, lineas, ...totales(lineas), cantidadItems: items.length, agregar, cambiarCantidad, quitar, vaciar, loading };
  }, [items, porId, loading, agregar, cambiarCantidad, quitar, vaciar]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);