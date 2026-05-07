import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, PackageCheck, Sun } from "lucide-react";
import { useState } from "react";
import { useTheme } from "../context/ThemeContext";

const linkClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-semibold transition ${isActive ? "text-mint" : "text-white/86 hover:text-white"}`;

export default function PublicNav() {
  const [open, setOpen] = useState(false);
  const { dark, setDark } = useTheme();
  const links = (
    <>
      <NavLink to="/" className={linkClass}>Home</NavLink>
      <NavLink to="/login" className={linkClass}>Login</NavLink>
      <NavLink to="/get-started" className={linkClass}>Get Started</NavLink>
      <NavLink to="/about" className={linkClass}>About</NavLink>
    </>
  );

  return (
    <nav className="absolute left-0 right-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-lg font-black text-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-jungle shadow-soft">
            <PackageCheck size={22} />
          </span>
          AI Smart Delivery
        </Link>
        <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-2 backdrop-blur md:flex">{links}</div>
        <div className="flex items-center gap-2">
          <button
            className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            onClick={() => setDark(!dark)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white md:hidden" onClick={() => setOpen(!open)}>
            <Menu size={20} />
          </button>
        </div>
      </div>
      {open && <div className="mx-4 rounded-2xl bg-jungle/95 p-3 shadow-soft md:hidden">{links}</div>}
    </nav>
  );
}
