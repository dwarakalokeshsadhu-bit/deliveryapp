import { Link, NavLink } from "react-router-dom";
import { Bell, Home, LogOut, Map, Moon, Package, Route, Sun, Truck, UserCog } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import ProfileCard from "./ProfileCard";

const linksByRole = {
  admin: [
    ["Dashboard", Home],
    ["Drivers", Truck],
    ["Orders", Package],
    ["Live Map", Map],
    ["Routes", Route]
  ],
  driver: [
    ["Deliveries", Package],
    ["Navigation", Route],
    ["History", Truck]
  ],
  customer: [
    ["Requests", Package],
    ["Tracking", Map],
    ["Notifications", Bell]
  ]
};

export default function AppLayout({ children, title }) {
  const { user, logout } = useAuth();
  const { dark, setDark } = useTheme();
  const links = linksByRole[user.role] || [];

  return (
    <div className="min-h-screen bg-[#f6fbf6] text-ink dark:bg-[#07130f] dark:text-white">
      <aside className="fixed bottom-0 left-0 top-auto z-20 flex w-full items-center justify-around border-t border-black/10 bg-white/95 px-2 py-2 shadow-soft dark:border-white/10 dark:bg-ink/95 md:bottom-auto md:top-0 md:h-screen md:w-72 md:flex-col md:items-stretch md:justify-start md:border-r md:border-t-0 md:p-5">
        <Link to="/" className="hidden items-center gap-2 text-xl font-black text-jungle dark:text-mint md:flex">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-jungle"><Truck /></span>
          Smart Delivery
        </Link>
        <div className="mt-0 hidden md:mt-8 md:block"><ProfileCard /></div>
        <nav className="flex flex-1 justify-around gap-1 md:mt-6 md:flex-none md:flex-col">
          {links.map(([label, Icon]) => (
            <a key={label} href={`#${label.toLowerCase().replaceAll(" ", "-")}`} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-ink/70 transition hover:bg-sage hover:text-jungle dark:text-white/70 dark:hover:bg-white/10">
              <Icon size={18} /> <span className="hidden md:inline">{label}</span>
            </a>
          ))}
        </nav>
        <div className="hidden gap-2 md:mt-auto md:flex">
          <button onClick={() => setDark(!dark)} className="grid h-11 w-11 place-items-center rounded-xl bg-sage text-jungle transition hover:bg-mint">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={logout} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-jungle px-4 py-3 text-sm font-bold text-white transition hover:bg-mint hover:text-jungle">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      <main className="pb-24 md:ml-72 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-black/5 bg-[#f6fbf6]/90 px-4 py-5 backdrop-blur dark:border-white/10 dark:bg-[#07130f]/90 sm:px-8">
          <p className="text-sm font-semibold text-jungle dark:text-mint">Welcome, {user.name}</p>
          <h1 className="text-2xl font-black md:text-3xl">{title}</h1>
        </header>
        <div className="px-4 py-6 sm:px-8">{children}</div>
      </main>
    </div>
  );
}
