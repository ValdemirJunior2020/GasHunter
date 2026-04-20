import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/services/firebase";
import { getUserData } from "@/services/userData";
import { useAppStore } from "@/store/useAppStore";

type AuthContextValue = {
  user: User | null;
  initializing: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const setFavoriteStationIds = useAppStore((state) => state.setFavoriteStationIds);
  const setPriceAlerts = useAppStore((state) => state.setPriceAlerts);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (nextUser) {
        const data = await getUserData(nextUser.uid);
        setFavoriteStationIds(data.favoriteStationIds ?? []);
        setPriceAlerts(data.priceAlerts ?? []);
      } else {
        setFavoriteStationIds([]);
        setPriceAlerts([]);
      }

      setInitializing(false);
    });

    return unsubscribe;
  }, [setFavoriteStationIds, setPriceAlerts]);

  const value = useMemo(
    () => ({
      user,
      initializing
    }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return value;
}
