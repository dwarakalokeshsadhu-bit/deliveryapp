import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function OAuthSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setUser, setToken } = useAuth();

  useEffect(() => {
    const token = params.get("token");
    if (!token) return navigate("/login");
    localStorage.setItem("smartDeliveryToken", token);
    setToken(token);
    api.get("/auth/me").then(({ data }) => {
      const user = data.user;
      localStorage.setItem("smartDeliveryUser", JSON.stringify(user));
      setUser(user);
      navigate("/dashboard");
    });
  }, [params, navigate, setUser, setToken]);

  return <div className="grid min-h-screen place-items-center bg-sage text-jungle"><p className="font-black">Completing Google sign-in...</p></div>;
}
