import { BrainCircuit, Clock, Map, Route, Shield, Truck } from "lucide-react";
import PublicNav from "../components/PublicNav";
import Footer from "../components/Footer";

export default function About() {
  const features = [
    ["AI-assisted driver assignment", BrainCircuit, "Weighted scoring ranks drivers by distance, availability, workload, rating, and expected completion time."],
    ["Traffic-aware ETA prediction", Clock, "ETA and delay risk are recalculated from delivery distance, active driver load, and traffic level."],
    ["Live driver tracking", Map, "Socket.io streams driver coordinates, order status, route updates, and customer notifications."],
    ["Route optimization", Route, "Multi-stop routes are sequenced with nearest-neighbor optimization for practical local delivery batches."],
    ["Role security", Shield, "JWT, bcrypt password hashing, protected APIs, and role-based authorization are built in."],
    ["Driver workload control", Truck, "Admins can identify overloaded drivers and rebalance high-priority deliveries quickly."]
  ];

  return (
    <div className="min-h-screen bg-[#f6fbf6] dark:bg-[#07130f]">
      <div className="hero-gradient relative px-4 pb-16 pt-32 text-white">
        <PublicNav />
        <div className="mx-auto max-w-5xl">
          <h1 className="text-4xl font-black md:text-6xl">About This Application</h1>
          <p className="mt-5 max-w-3xl text-lg text-white/84">A production-ready MERN platform for admins, drivers, and customers to manage deliveries with real-time visibility and intelligent routing decisions.</p>
        </div>
      </div>
      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(([title, Icon, text]) => (
          <article key={title} className="hover-lift rounded-2xl bg-white p-6 shadow-soft dark:bg-white/10">
            <Icon className="mb-4 text-jungle dark:text-mint" />
            <h2 className="text-xl font-black">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-ink/70 dark:text-white/70">{text}</p>
          </article>
        ))}
      </main>
      <Footer />
    </div>
  );
}
