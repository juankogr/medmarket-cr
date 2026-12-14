import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "../lib/alert";

const CompareContext = createContext(null);
const STORAGE_KEY = "mm_compare";
export const MAX_COMPARAR = 4;

const leer = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string").slice(0, MAX_COMPARAR) : [];
  } catch {
    return [];
  }
};

export const CompareProvider = ({ children }) => {
  const [ids, setIds] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* sin almacenamiento */
    }
  }, [ids]);

  const toggle = useCallback((id) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARAR) {
        toast.fire({ icon: "info", title: `Puedes comparar hasta ${MAX_COMPARAR} productos.` });
        return prev;
      }
      return [...prev, id];
    });
  }, []);
  const limpiar = useCallback(() => setIds([]), []);

  const value = useMemo(() => ({ ids, enComparador: (id) => ids.includes(id), toggle, limpiar }), [ids, toggle, limpiar]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCompare = () => useContext(CompareContext);
