import { Link } from "react-router-dom";
import { ArrowRight, MapPinned, PackageSearch, ShieldCheck, Zap } from "lucide-react";
import PublicNav from "../components/PublicNav";
import Footer from "../components/Footer";
import heroImage from "../assets/delivery-hero.svg";

export default function Home() {
  return (
    <div className="bg-[#f6fbf6] dark:bg-[#07130f]">
      <section className="hero-gradient relative min-h-screen overflow-hidden px-4 pt-28 text-white sm:px-6 lg:px-8">
        <PublicNav />
        <div className="mx-auto grid max-w-7xl items-center gap-10 pb-16 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-white/16 px-4 py-2 text-sm font-bold backdrop-blur">Traffic-aware delivery intelligence</p>
            <h1 className="max-w-4xl text-4xl font-black leading-tight sm:text-6xl lg:text-7xl">AI Smart Delivery Navigation System</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/86">
              Plan smarter routes, assign the right driver, predict ETA changes, and let customers follow every delivery in real time.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/get-started" className="hover-lift inline-flex items-center gap-2 rounded-full bg-mint px-6 py-4 font-black text-jungle">
                Get Started <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-4 font-black text-white transition hover:bg-white hover:text-jungle">
                Login
              </Link>
            </div>
          </div>
          <div className="relative">
            <img src={heroImage} alt="Scooter delivery with phone navigation" className="hover-lift mx-auto w-full max-w-[560px] rounded-[28px] object-cover shadow-2xl" />
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl gap-4 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Smart assignment", Zap],
            ["Live tracking", MapPinned],
            ["Secure roles", ShieldCheck],
            ["Order visibility", PackageSearch]
          ].map(([label, Icon]) => (
            <div key={label} className="glass hover-lift rounded-2xl p-5 text-jungle">
              <Icon className="mb-3" />
              <p className="font-black">{label}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
