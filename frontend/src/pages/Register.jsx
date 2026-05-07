import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import PublicNav from "../components/PublicNav";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "customer" });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    try {
      await register(form);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="hero-gradient min-h-screen px-4 pt-28">
      <PublicNav />
      <form onSubmit={submit} className="glass mx-auto mt-8 max-w-2xl rounded-3xl p-6 shadow-2xl">
        <h1 className="text-3xl font-black text-jungle">Get Started</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {["name", "email", "phone"].map((field) => (
            <label key={field} className="block text-sm font-bold capitalize">{field}
              <input className="mt-2 w-full rounded-xl border border-jungle/10 px-4 py-3 outline-none focus:ring-2 focus:ring-mint" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
            </label>
          ))}
          <label className="block text-sm font-bold">Password
            <input type="password" className="mt-2 w-full rounded-xl border border-jungle/10 px-4 py-3 outline-none focus:ring-2 focus:ring-mint" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          <label className="block text-sm font-bold">Role
            <select className="mt-2 w-full rounded-xl border border-jungle/10 px-4 py-3 outline-none focus:ring-2 focus:ring-mint" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="customer">Customer</option>
              <option value="driver">Driver</option>
            </select>
          </label>
        </div>
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-jungle px-4 py-3 font-black text-white transition hover:bg-mint hover:text-jungle">Create Account</button>
        <p className="mt-5 text-center text-sm">Already registered? <Link className="font-black text-jungle" to="/login">Login</Link></p>
      </form>
    </div>
  );
}
