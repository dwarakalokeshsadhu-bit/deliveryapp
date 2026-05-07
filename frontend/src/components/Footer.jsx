import { Mail, UserRound, Github, GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-ink px-4 py-10 text-sage">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
        <div>
          <h3 className="text-lg font-black text-white">AI Smart Delivery Navigation System</h3>
          <p className="mt-2 text-sm text-sage/80">Individual MERN project for intelligent delivery routing, tracking, and analytics.</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2"><UserRound size={16} /> Developer: Dwaraka Lokesh</p>
          <p className="flex items-center gap-2"><Mail size={16} /> Email: dwarakalokeshsadhu@gmail.com</p>
          <a className="flex items-center gap-2 transition hover:text-white" href="https://github.com/dwarakalokeshsadhu-bit" target="_blank" rel="noreferrer">
            <Github size={16} /> GitHub: dwarakalokeshsadhu-bit
          </a>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2"><GraduationCap size={16} /> Built as an individual academic project.</p>
          <p className="text-sage/70">Developed and maintained by Dwaraka Lokesh.</p>
        </div>
      </div>
    </footer>
  );
}
