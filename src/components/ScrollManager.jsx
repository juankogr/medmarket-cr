import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Sube al inicio al cambiar de página o baja al ancla (#seccion) si existe
export const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: "smooth" }); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};
