import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Activity, AlertTriangle, CheckCircle2, Download, Package, Plus, Search, Truck, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import MapPanel from "../components/MapPanel";
import api from "../services/api";
import { getSocket } from "../services/socket";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [orderForm, setOrderForm] = useState({
    pickupLocation: { address: "Guindy, Chennai", lat: 13.0102, lng: 80.2157 },
    dropLocation: { address: "Velachery, Chennai", lat: 12.9815, lng: 80.218 },
    packageDetails: { description: "Priority parcel", weightKg: 2, fragile: false },
    priority: "High"
  });

  const load = async () => {
    const [a, d, o] = await Promise.all([
      api.get("/analytics/dashboard"),
      api.get(`/drivers?search=${search}`),
      api.get("/orders?limit=50")
    ]);
    setAnalytics(a.data);
    setDrivers(d.data.drivers);
    setOrders(o.data.orders);
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket?.on("driver:location", load);
    socket?.on("order:assigned", load);
    socket?.on("order:status", load);
    return () => {
      socket?.off("driver:location", load);
      socket?.off("order:assigned", load);
      socket?.off("order:status", load);
    };
  }, []);

  const createOrder = async (event) => {
    event.preventDefault();
    await api.post("/orders", orderForm);
    toast.success("Order created");
    load();
  };

  const autoAssign = async (id) => {
    const { data } = await api.post(`/orders/${id}/auto-assign`);
    toast.success(`Assigned to ${data.recommendation.driver.user.name}`);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    toast.success("Status updated");
    load();
  };

  const exportReport = () => {
    const rows = orders.map((o) => `${o._id},${o.deliveryStatus},${o.priority},${o.distanceKm || 0},${o.delayRisk || 0}`).join("\n");
    const blob = new Blob([`id,status,priority,distanceKm,delayRisk\n${rows}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "delivery-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totals = analytics?.totals || {};

  return (
    <AppLayout title="Admin Dashboard">
      <section id="dashboard" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard label="Total orders" value={totals.totalOrders ?? "..."} icon={Package} />
        <StatCard label="Delivered" value={totals.deliveredOrders ?? "..."} icon={CheckCircle2} />
        <StatCard label="Pending" value={totals.pendingOrders ?? "..."} icon={Activity} tone="orange" />
        <StatCard label="Active drivers" value={totals.activeDrivers ?? "..."} icon={Truck} />
        <StatCard label="Delayed risk" value={totals.delayedDeliveries ?? "..."} icon={AlertTriangle} tone="red" />
        <StatCard label="Efficiency" value={`${totals.routeEfficiency ?? 0}%`} icon={Zap} />
      </section>

      <section id="live-map" className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
        <MapPanel drivers={drivers} orders={orders} />
        <div className="rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-black">Driver Workload</h2>
            <button onClick={exportReport} className="rounded-xl bg-sage p-3 text-jungle transition hover:bg-mint" title="Export report"><Download size={18} /></button>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics?.driverWorkload || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="activeDeliveries" fill="#69dc58" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section id="orders" className="mt-6 rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black">Order Management</h2>
          <div className="flex items-center gap-2 rounded-xl bg-sage px-3 py-2 text-jungle">
            <Search size={16} />
            <input className="bg-transparent text-sm outline-none" placeholder="Search drivers" value={search} onChange={(e) => setSearch(e.target.value)} onBlur={load} />
          </div>
        </div>
        <form onSubmit={createOrder} className="mb-5 grid gap-3 lg:grid-cols-5">
          <input className="rounded-xl border px-3 py-2 text-sm dark:bg-ink" value={orderForm.pickupLocation.address} onChange={(e) => setOrderForm({ ...orderForm, pickupLocation: { ...orderForm.pickupLocation, address: e.target.value } })} />
          <input className="rounded-xl border px-3 py-2 text-sm dark:bg-ink" value={orderForm.dropLocation.address} onChange={(e) => setOrderForm({ ...orderForm, dropLocation: { ...orderForm.dropLocation, address: e.target.value } })} />
          <input className="rounded-xl border px-3 py-2 text-sm dark:bg-ink" value={orderForm.packageDetails.description} onChange={(e) => setOrderForm({ ...orderForm, packageDetails: { ...orderForm.packageDetails, description: e.target.value } })} />
          <select className="rounded-xl border px-3 py-2 text-sm dark:bg-ink" value={orderForm.priority} onChange={(e) => setOrderForm({ ...orderForm, priority: e.target.value })}>
            {["Low", "Normal", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-jungle px-4 py-2 text-sm font-black text-white transition hover:bg-mint hover:text-jungle"><Plus size={16} /> Create</button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-ink/50 dark:text-white/50"><tr><th className="py-3">Customer</th><th>Destination</th><th>Priority</th><th>Status</th><th>Driver</th><th>Delay</th><th>Actions</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-black/5 dark:border-white/10">
                  <td className="py-3 font-bold">{order.customer?.name}</td>
                  <td>{order.dropLocation.address}</td>
                  <td>{order.priority}</td>
                  <td>{order.deliveryStatus}</td>
                  <td>{order.assignedDriver?.user?.name || "Unassigned"}</td>
                  <td>{order.delayRisk || 0}%</td>
                  <td className="flex gap-2 py-2">
                    <button onClick={() => autoAssign(order._id)} className="rounded-lg bg-mint px-3 py-2 font-bold text-jungle">AI assign</button>
                    <select onChange={(e) => updateStatus(order._id, e.target.value)} value={order.deliveryStatus} className="rounded-lg border px-2 dark:bg-ink">
                      {["Pending", "Assigned", "Picked Up", "In Transit", "Delivered", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section id="drivers" className="mt-6 rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
        <h2 className="text-xl font-black">Driver Management</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {drivers.map((driver) => (
            <article key={driver._id} className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-black">{driver.user?.name}</p>
                  <p className="text-sm text-ink/60 dark:text-white/60">{driver.vehicle?.type} • {driver.vehicle?.plateNumber || "No plate"}</p>
                </div>
                <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-jungle">{driver.availability}</span>
              </div>
              <p className="mt-3 text-sm text-ink/60 dark:text-white/60">Active deliveries: {driver.activeDeliveries?.length || 0}</p>
              <p className="text-sm text-ink/60 dark:text-white/60">Location: {driver.currentLocation?.address || "No live location"}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="routes" className="mt-6 rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
        <h2 className="text-xl font-black">Route Intelligence</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-sage p-4 text-jungle dark:bg-white/10 dark:text-mint">
            <p className="font-black">AI assignment</p>
            <p className="mt-2 text-sm">Ranks drivers by distance, availability, workload, rating, and estimated completion time.</p>
          </div>
          <div className="rounded-2xl bg-sage p-4 text-jungle dark:bg-white/10 dark:text-mint">
            <p className="font-black">Delay prediction</p>
            <p className="mt-2 text-sm">Combines traffic level, distance, active load, priority, and package fragility.</p>
          </div>
          <div className="rounded-2xl bg-sage p-4 text-jungle dark:bg-white/10 dark:text-mint">
            <p className="font-black">Live rerouting</p>
            <p className="mt-2 text-sm">OpenStreetMap route previews are drawn from driver to warehouse pickup to customer drop.</p>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}
