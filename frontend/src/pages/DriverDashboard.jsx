import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, Navigation, PackageCheck, RadioTower } from "lucide-react";
import AppLayout from "../components/AppLayout";
import MapPanel from "../components/MapPanel";
import StatCard from "../components/StatCard";
import api from "../services/api";
import { getSocket } from "../services/socket";

export default function DriverDashboard() {
  const [orders, setOrders] = useState([]);
  const [location, setLocation] = useState({ address: "Live GPS", lat: 13.0418, lng: 80.2341 });
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [routeSummary, setRouteSummary] = useState(null);

  const load = async () => {
    const { data } = await api.get("/drivers/me/deliveries");
    setOrders(data.orders);
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      setLocation((current) => {
        const next = {
          ...current,
          lat: current.lat + (Math.random() - 0.5) / 1000,
          lng: current.lng + (Math.random() - 0.5) / 1000
        };
        getSocket()?.emit("driver:location", next);
        return next;
      });
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    toast.success(`Marked ${status}`);
    load();
  };

  const navigateToOrder = (order) => {
    const origin = `${order.pickupLocation.lat},${order.pickupLocation.lng}`;
    const destination = `${order.dropLocation.lat},${order.dropLocation.lng}`;
    window.open(
      `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const completed = orders.filter((o) => o.deliveryStatus === "Delivered").length;
  const selectedOrder = orders.find((order) => order._id === selectedOrderId) || orders[0];
  const driverMarker = useMemo(() => [{ currentLocation: location, user: { name: "You" } }], [location]);

  return (
    <AppLayout title="Driver Dashboard">
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Assigned deliveries" value={orders.length} icon={PackageCheck} />
        <StatCard label="Completed" value={completed} icon={CheckCircle2} />
        <StatCard label="Live GPS" value="On" icon={RadioTower} />
      </section>
      <section id="deliveries" className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <div id="navigation" className="space-y-4">
          <MapPanel
            drivers={driverMarker}
            orders={selectedOrder ? [selectedOrder] : orders}
            selectedOrder={selectedOrder}
            routeMode="warehouseToCustomer"
            showRouteGuide
            onRouteReady={setRouteSummary}
          />
          {selectedOrder && (
            <div className="rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-black uppercase text-jungle/70 dark:text-mint/80">Selected customer route</p>
                  <h2 className="mt-1 text-xl font-black">{selectedOrder.dropLocation.address}</h2>
                </div>
                {routeSummary && (
                  <span className="rounded-full bg-sage px-3 py-1 text-sm font-black text-jungle">
                    {routeSummary.distanceKm} km / {routeSummary.etaMin} min
                  </span>
                )}
              </div>
              <div className="mt-4 grid gap-3 text-sm text-ink/70 dark:text-white/70 sm:grid-cols-2">
                <div className="rounded-xl bg-sage p-3 text-jungle dark:bg-white/10 dark:text-mint">
                  <p className="font-black">Warehouse</p>
                  <p>{selectedOrder.pickupLocation.address}</p>
                </div>
                <div className="rounded-xl bg-cream p-3 text-ink dark:bg-white/10 dark:text-white">
                  <p className="font-black">Customer</p>
                  <p>{selectedOrder.customer?.name || "Selected customer"}</p>
                  <p>{selectedOrder.customer?.phone || selectedOrder.dropLocation.address}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order._id} onClick={() => setSelectedOrderId(order._id)} className={`rounded-2xl bg-white p-5 shadow-soft transition dark:bg-white/10 ${selectedOrder?._id === order._id ? "ring-2 ring-mint" : "hover:ring-2 hover:ring-sage"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black">{order.dropLocation.address}</p>
                  <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Warehouse: {order.pickupLocation.address}</p>
                  <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{order.customer?.name} - {order.customer?.phone}</p>
                </div>
                <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-jungle">{order.priority}</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-ink/70 dark:text-white/70"><Clock size={16} /> ETA {order.eta ? new Date(order.eta).toLocaleTimeString() : "Calculating"}</div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={(event) => { event.stopPropagation(); setStatus(order._id, "Assigned"); }} className="rounded-xl border border-jungle/20 px-4 py-2 text-sm font-black text-jungle transition hover:bg-sage">Accept</button>
                <button onClick={(event) => { event.stopPropagation(); setStatus(order._id, "Cancelled"); }} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-50">Reject</button>
                {["Picked Up", "In Transit", "Delivered"].map((status) => (
                  <button key={status} onClick={(event) => { event.stopPropagation(); setStatus(order._id, status); }} className="rounded-xl bg-jungle px-4 py-2 text-sm font-black text-white transition hover:bg-mint hover:text-jungle">{status}</button>
                ))}
                <button onClick={(event) => { event.stopPropagation(); navigateToOrder(order); }} className="rounded-xl border border-jungle/20 px-4 py-2 text-sm font-black text-jungle transition hover:bg-sage"><Navigation size={16} className="inline" /> Open route</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="history" className="mt-6 rounded-2xl bg-white p-5 shadow-soft dark:bg-white/10">
        <h2 className="text-xl font-black">Delivery History</h2>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">{completed} completed deliveries in this account.</p>
      </section>
    </AppLayout>
  );
}
