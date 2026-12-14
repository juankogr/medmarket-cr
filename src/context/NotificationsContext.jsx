import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { subscribeNotificaciones } from "../services/notificacionService";

const NotificationsContext = createContext(null);

export const NotificationsProvider = ({ children }) => {
  const { user } = useAuth();
  const [lista, setLista] = useState([]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    return subscribeNotificaciones(user.uid, setLista, (e) => console.error(e));
  }, [user?.uid]);

  const value = useMemo(() => {
    const visibles = user ? lista : [];
    return { lista: visibles, noLeidas: visibles.filter((n) => !n.leida).length };
  }, [lista, user]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationsContext);
