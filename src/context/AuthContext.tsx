import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  loginUser,
  registerUser,
  logoutUser,
  getMe
} from "../api/api";
import type { RegisterData } from "../api/api";

export interface User {
  id: number;
  name: string;
  email: string;
  user_type?: "user" | "admin" | "super_admin";
  roles?: {
    id?: number;
    name: string;
  }[];
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (loginValue: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
  const boot = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const meRes = await getMe();
      setUser(meRes.data.user);
      localStorage.setItem("user", JSON.stringify(meRes.data.user));
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  boot();
}, []);



 const login = async (loginValue: string, password: string) => {
  const { data } = await loginUser({
    login: loginValue,
    password,
  });

  localStorage.setItem("token", data.token);

  const meRes = await getMe();

  setUser(meRes.data.user);
  localStorage.setItem("user", JSON.stringify(meRes.data.user));
};

  const register = async (data: RegisterData) => {
  const { data: res } = await registerUser(data);

  // 1) token prvo
  localStorage.setItem("token", res.token);

  // 2) povuci user + roles
  const meRes = await getMe();

  setUser(meRes.data.user);
  localStorage.setItem("user", JSON.stringify(meRes.data.user));
};


  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};

