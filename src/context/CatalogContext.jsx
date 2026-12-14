import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { subscribeCategorias, subscribeProductosActivos } from "../services/catalogService";

const CatalogContext = createContext(null);

export const CatalogProvider = ({ children }) => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ready, setReady] = useState({ productos: false, categorias: false });
  const [error, setError] = useState("");

  useEffect(() => {
    const fail = (e) => {
      console.error(e);
      setError("No se pudo cargar el catálogo. Revise su conexión y las reglas de Firestore.");
      setReady({ productos: true, categorias: true });
    };
    const u1 = subscribeProductosActivos((lista) => {
      setProductos(lista);
      setReady((r) => ({ ...r, productos: true }));
    }, fail);
    const u2 = subscribeCategorias((lista) => {
      setCategorias(lista.filter((c) => c.estado !== "inactiva").sort((a, b) => a.nombre.localeCompare(b.nombre, "es")));
      setReady((r) => ({ ...r, categorias: true }));
    }, fail);
    return () => { u1(); u2(); };
  }, []);

  const value = useMemo(() => {
    const porId = Object.fromEntries(productos.map((p) => [p.id, p]));
    const proveedores = [...new Map(productos.map((p) => [p.id_distribuidor, p.nombre_distribuidor])).entries()]
      .map(([id, nombre]) => ({ id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return { productos, porId, categorias, proveedores, error, loading: !ready.productos || !ready.categorias };
  }, [productos, categorias, ready, error]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = () => useContext(CatalogContext);
