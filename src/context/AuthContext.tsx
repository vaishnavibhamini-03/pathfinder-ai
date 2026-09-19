import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  type AuthResult,
  type AuthUser,
} from "@/services/authService";

type AuthContextValue = {
  user: AuthUser | null;
  ready: boolean;
  login: (input: { identifier: string; password: string }) => Promise<AuthResult>;
  register: (input: {
    fullName: string;
    identifier: string;
    password: string;
    preferredLanguage: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(getCurrentUser());
    setReady(true);
  }, []);

  const login: AuthContextValue["login"] = useCallback(async (input) => {
    const result = await loginUser(input);
    if (result.ok) setUser(result.data);
    return result;
  }, []);

  const register: AuthContextValue["register"] = useCallback(async (input) => {
    const result = await registerUser(input);
    if (result.ok) setUser(result.data);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
