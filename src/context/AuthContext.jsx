import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);        // usuario de Firebase Authentication
  const [profile, setProfile] = useState(null);  // documento de la colección "usuarios"
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);

  // 1) Sesión de Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setProfileReady(false);
      } else {
        setProfile(null);
        setProfileReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2) Perfil (rol, estado) en Firestore, en tiempo real
  useEffect(() => {
    if (!user?.uid) return undefined;
    return onSnapshot(
      doc(db, "usuarios", user.uid),
      (snapshot) => {
        setProfile(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
        setProfileReady(true);
      },
      (error) => {
        console.error(error);
        setProfile(null);
        setProfileReady(true);
      },
    );
  }, [user?.uid]);

  const value = useMemo(
    () => ({
      user,
      profile,
      rol: profile?.rol ?? null,
      loading: !authReady || (Boolean(user) && !profileReady),
    }),
    [user, profile, authReady, profileReady],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
