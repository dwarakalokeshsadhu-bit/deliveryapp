export default function StatCard({ label, value, icon: Icon, tone = "green" }) {
  const colors = tone === "orange" ? "bg-honey/25 text-[#8a4a00]" : tone === "red" ? "bg-red-100 text-red-700" : "bg-mint/25 text-jungle";
  return (
    <div className="hover-lift rounded-2xl border border-black/5 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-white/10">
      <div className={`mb-4 grid h-11 w-11 place-items-center rounded-xl ${colors}`}>{Icon && <Icon size={21} />}</div>
      <p className="text-sm font-semibold text-ink/60 dark:text-white/60">{label}</p>
      <p className="mt-1 text-3xl font-black">{value}</p>
    </div>
  );
}
