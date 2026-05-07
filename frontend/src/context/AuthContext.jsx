import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { connectSocket } from "../services/socket";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("smartDeliveryUser") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("smartDeliveryToken"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) connectSocket(token);
  }, [token]);

  const persist = (payload) => {
    localStorage.setItem("smartDeliveryToken", payload.token);
    localStorage.setItem("smartDeliveryUser", JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", credentials);
      persist(data);
      toast.success("Welcome back");
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      persist(data);
      toast.success("Account created");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Ignore errors, proceed with client-side logout
    }
    localStorage.removeItem("smartDeliveryToken");
    localStorage.removeItem("smartDeliveryUser");
    setUser(null);
    setToken(null);
    toast.success("Logged out successfully");
  };

  const value = useMemo(() => ({ user, token, loading, login, register, logout, setUser, setToken }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
