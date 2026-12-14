import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { agregarFavorito, quitarFavorito, subscribeFavoritos } from "../services/favoritosService";
import { showError } from "../lib/alert";

const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    return subscribeFavoritos(user.uid, setIds, (e) => console.error(e));
  }, [user?.uid]);

  const toggle = useCallback(
    async (idProducto) => {
      if (!user) {
        navigate("/ingresar", { state: { from: location } });
        return;
      }
      try {
        if (ids.includes(idProducto)) await quitarFavorito(user.uid, idProducto);
        else await agregarFavorito(user.uid, idProducto);
      } catch (error) {
        showError(error, "No fue posible actualizar tus favoritos.");
      }
    },
    [user, ids, navigate, location],
  );

  const value = useMemo(() => ({ ids: user ? ids : [], esFavorito: (id) => Boolean(user) && ids.includes(id), toggle }), [ids, user, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => useContext(FavoritesContext);
