import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import { Chrome } from "lucide-react";
import PublicNav from "../components/PublicNav";
import { API_URL } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "admin@smartdelivery.dev", password: "password123" });
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    try {
      await login(form);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  if (user) navigate("/dashboard");

  return (
    <div className="hero-gradient min-h-screen px-4 pt-28">
      <PublicNav />
      <form onSubmit={submit} className="glass mx-auto mt-8 max-w-md rounded-3xl p-6 shadow-2xl">
        <h1 className="text-3xl font-black text-jungle">Login</h1>
        <p className="mt-2 text-sm text-ink/70">Use seeded credentials after running npm run seed, or create a new account.</p>
        <label className="mt-6 block text-sm font-bold">Email</label>
        <input className="mt-2 w-full rounded-xl border border-jungle/10 px-4 py-3 outline-none focus:ring-2 focus:ring-mint" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="mt-4 block text-sm font-bold">Password</label>
        <input type="password" className="mt-2 w-full rounded-xl border border-jungle/10 px-4 py-3 outline-none focus:ring-2 focus:ring-mint" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-jungle px-4 py-3 font-black text-white transition hover:bg-mint hover:text-jungle disabled:opacity-60">Login</button>
        <a href={`${API_URL}/auth/google`} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-jungle/15 px-4 py-3 font-black text-jungle transition hover:bg-sage">
          <Chrome size={18} /> Continue with Google
        </a>
        <p className="mt-5 text-center text-sm">New here? <Link className="font-black text-jungle" to="/get-started">Get started</Link></p>
      </form>
    </div>
  );
}
