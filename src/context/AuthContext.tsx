import { useState, type ReactNode } from "react";
import * as authApi from "../utils/authApi";
import type { AuthUser } from "../utils/authApi";
import { AuthContext, type AuthContextValue } from "./authContextValue";

interface AuthProviderProps {
  initialUser: AuthUser | null;
  children: ReactNode;
}

export function AuthProvider({ initialUser, children }: AuthProviderProps) {
  const [user, setUser] = useState(initialUser);

  const value: AuthContextValue = {
    user,
    async login(email, password) {
      const loggedInUser = await authApi.login(email, password);
      setUser(loggedInUser);
    },
    async register(email, password, name, playerKey) {
      const newUser = await authApi.register(email, password, name, playerKey);
      setUser(newUser);
    },
    async logout() {
      await authApi.logout();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
