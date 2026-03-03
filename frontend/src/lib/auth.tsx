import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { authApi, type LoginResponse } from "./api/auth";

interface AuthState {
  token: string | null;
  username: string | null;
  fullName: string | null;
  roles: string[];
  permissions: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (...permissions: string[]) => boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function loadFromStorage(): Partial<AuthState> {
  const token = localStorage.getItem("token");
  const raw = localStorage.getItem("user");
  if (token && raw) {
    try {
      const user = JSON.parse(raw);
      return {
        token,
        username: user.username,
        fullName: user.fullName,
        roles: user.roles || [],
        permissions: user.permissions || [],
        isAuthenticated: true,
      };
    } catch {
      // corrupted — clear
    }
  }
  return { token: null, username: null, fullName: null, roles: [], permissions: [], isAuthenticated: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = loadFromStorage();
  const [state, setState] = useState<AuthState>({
    token: stored.token ?? null,
    username: stored.username ?? null,
    fullName: stored.fullName ?? null,
    roles: stored.roles ?? [],
    permissions: stored.permissions ?? [],
    isAuthenticated: stored.isAuthenticated ?? false,
    isLoading: !!stored.token, // if we have a token, verify it
  });

  // Verify token on mount
  useEffect(() => {
    if (!state.token) return;
    authApi.me()
      .then((res: LoginResponse) => {
        setState({
          token: state.token,
          username: res.username,
          fullName: res.fullName,
          roles: res.roles,
          permissions: res.permissions,
          isAuthenticated: true,
          isLoading: false,
        });
        localStorage.setItem("user", JSON.stringify(res));
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setState({ token: null, username: null, fullName: null, roles: [], permissions: [], isAuthenticated: false, isLoading: false });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login({ username, password });
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res));
    setState({
      token: res.token,
      username: res.username,
      fullName: res.fullName,
      roles: res.roles,
      permissions: res.permissions,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setState({ token: null, username: null, fullName: null, roles: [], permissions: [], isAuthenticated: false, isLoading: false });
  }, []);

  const hasPermission = useCallback((permission: string) => {
    if (state.roles.includes("ADMIN")) return true;
    return state.permissions.includes(permission);
  }, [state.roles, state.permissions]);

  const hasAnyPermission = useCallback((...permissions: string[]) => {
    if (state.roles.includes("ADMIN")) return true;
    return permissions.some(p => state.permissions.includes(p));
  }, [state.roles, state.permissions]);

  const hasRole = useCallback((role: string) => {
    return state.roles.includes(role);
  }, [state.roles]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasPermission, hasAnyPermission, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
