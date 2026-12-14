import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addItem, removeItem, resolverCarrito, sanearItems, setCantidad, totales } from "../domain/cart";
import { useCatalog } from "./CatalogContext";

const CartContext = createContext(null);
const STORAGE_KEY = "mm_cart";

const leer = () => {
  try {
    return sanearItems(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { porId, loading } = useCatalog();
  const [items, setItems] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* sin almacenamiento disponible: el carrito vive solo en memoria */
    }
  }, [items]);

  const agregar = useCallback((item) => setItems((prev) => addItem(prev, item)), []);
  const cambiarCantidad = useCallback((key, n) => setItems((prev) => setCantidad(prev, key, n)), []);
  const quitar = useCallback((key) => setItems((prev) => removeItem(prev, key)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    // Mientras carga el catálogo no se marcan líneas como no disponibles
    const lineas = loading ? [] : resolverCarrito(items, porId);
    return { items, lineas, ...totales(lineas), cantidadItems: items.length, agregar, cambiarCantidad, quitar, vaciar, loading };
  }, [items, porId, loading, agregar, cambiarCantidad, quitar, vaciar]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
