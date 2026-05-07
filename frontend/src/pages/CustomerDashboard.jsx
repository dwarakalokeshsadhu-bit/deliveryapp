import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Bell, Clock, MapPinned, PackagePlus } from "lucide-react";
import AppLayout from "../components/AppLayout";
import MapPanel from "../components/MapPanel";
import StatCard from "../components/StatCard";
import api from "../services/api";
import { getSocket } from "../services/socket";

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [liveDrivers, setLiveDrivers] = useState({});
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [form, setForm] = useState({
    pickupLocation: { address: "T Nagar, Chennai", lat: 13.0418, lng: 80.2341 },
    dropLocation: { address: "Adyar, Chennai", lat: 13.0067, lng: 80.2578 },
    packageDetails: { description: "Documents", weightKg: 1, fragile: false },
    priority: "Normal"
  });

  const load = async () => {
    const [o, n] = await Promise.all([api.get("/orders?limit=20"), api.get("/notifications")]);
    setOrders(o.data.orders);
    setNotifications(n.data.notifications);
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket?.on("notification:new", (notification) => setNotifications((prev) => [notification, ...prev]));
    socket?.on("order:status", load);
    socket?.on("driver:location", ({ driverId, location, driver }) => {
      setLiveDrivers((prev) => ({ ...prev, [driverId]: { ...(driver || {}), currentLocation: location } }));
    });
    return () => {
      socket?.off("notification:new");
      socket?.off("order:status", load);
      socket?.off("driver:location");
    };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    await api.post("/orders", form);
    toast.success("Delivery request placed");
    load();
  };

  const active = orders.filter((o) => !["Delivered", "Cancelled"].includes(o.deliveryStatus));
  const selectedOrder = orders.find((order) => order._id === selectedOrderId) || active[0] || orders[0];
  const assignedDriverId = selectedOrder?.assignedDriver?._id;
  const trackedDriver = liveDrivers[assignedDriverId] || selectedOrder?.assignedDriver;

  return (
    <AppLayout title="Customer Panel">
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="My orders" value={orders.length} icon={PackagePlus} />
        <StatCard label="Active tracking" value={active.length} icon={MapPinned} />
        <StatCard label="Notifications" value={notifications.filter((n) => !n.read).length} icon={Bell} />
      </section>
      <section id="requests" className="mt-6 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
          <h2 className="text-xl font-black">Place Delivery Request</h2>
          <label className="mt-4 block text-sm font-bold">Pickup location</label>
          <input className="mt-2 w-full rounded-xl border px-3 py-3 dark:bg-ink" value={form.pickupLocation.address} onChange={(e) => setForm({ ...form, pickupLocation: { ...form.pickupLocation, address: e.target.value } })} />
          <label className="mt-4 block text-sm font-bold">Delivery location</label>
          <input className="mt-2 w-full rounded-xl border px-3 py-3 dark:bg-ink" value={form.dropLocation.address} onChange={(e) => setForm({ ...form, dropLocation: { ...form.dropLocation, address: e.target.value } })} />
          <label className="mt-4 block text-sm font-bold">Package details</label>
          <textarea className="mt-2 w-full rounded-xl border px-3 py-3 dark:bg-ink" value={form.packageDetails.description} onChange={(e) => setForm({ ...form, packageDetails: { ...form.packageDetails, description: e.target.value } })} />
          <select className="mt-4 w-full rounded-xl border px-3 py-3 dark:bg-ink" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            {["Low", "Normal", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="mt-5 w-full rounded-xl bg-jungle px-4 py-3 font-black text-white transition hover:bg-mint hover:text-jungle">Submit Request</button>
        </form>
        <div id="tracking">
          <MapPanel drivers={trackedDriver ? [trackedDriver] : []} orders={selectedOrder ? [selectedOrder] : active} selectedOrder={selectedOrder} />
          <div className="mt-5 space-y-3">
            {orders.map((order) => (
              <article key={order._id} onClick={() => setSelectedOrderId(order._id)} className={`rounded-2xl bg-white p-5 shadow-soft transition dark:bg-white/10 ${selectedOrder?._id === order._id ? "ring-2 ring-mint" : "hover:ring-2 hover:ring-sage"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-black">{order.dropLocation.address}</p>
                  <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-jungle">{order.deliveryStatus}</span>
                </div>
                <p className="mt-2 text-sm text-ink/60 dark:text-white/60">Warehouse: {order.pickupLocation.address}</p>
                <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Driver: {order.assignedDriver?.user?.name || "Waiting for assignment"}</p>
                <div className="mt-3 flex items-center gap-2 text-sm text-ink/60 dark:text-white/60"><Clock size={16} /> ETA {order.eta ? new Date(order.eta).toLocaleString() : "Waiting for assignment"}</div>
                <div className="mt-4 flex gap-2">
                  {["Pending", "Assigned", "Picked Up", "In Transit", "Delivered"].map((status) => (
                    <span key={status} className={`h-2 flex-1 rounded-full ${order.statusTimeline?.some((item) => item.status === status) ? "bg-mint" : "bg-sage dark:bg-white/20"}`} />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="notifications" className="mt-6 rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
        <h2 className="text-xl font-black">Notifications</h2>
        <div className="mt-4 grid gap-3">
          {notifications.slice(0, 5).map((notification) => (
            <div key={notification._id} className="rounded-xl bg-sage p-4 text-sm text-jungle dark:bg-white/10 dark:text-mint">
              <p className="font-black">{notification.title}</p>
              <p>{notification.message}</p>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
