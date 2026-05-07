import { useEffect, useMemo } from "react";
import { ExternalLink, MapPinned, Route } from "lucide-react";

const DEFAULT_CENTER = [80.226, 13.03];

const toPoint = (location) => (
  Number.isFinite(Number(location?.lat)) && Number.isFinite(Number(location?.lng))
    ? [Number(location.lng), Number(location.lat)]
    : null
);

const haversineKm = (from, to) => {
  if (!from || !to) return 0;
  const [fromLng, fromLat] = from.map(Number);
  const [toLng, toLat] = to.map(Number);
  const radiusKm = 6371;
  const dLat = ((toLat - fromLat) * Math.PI) / 180;
  const dLng = ((toLng - fromLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((fromLat * Math.PI) / 180) *
      Math.cos((toLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return radiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const estimateRouteSummary = (points) => {
  if (points.length < 2) return null;
  const distanceKm = points.slice(1).reduce((total, point, index) => total + haversineKm(points[index], point), 0);
  return {
    distanceKm: Number(distanceKm.toFixed(1)),
    etaMin: Math.max(1, Math.round((distanceKm / 28) * 60))
  };
};

const makeBounds = (points) => {
  const validPoints = points.length ? points : [DEFAULT_CENTER];
  const lngs = validPoints.map(([lng]) => lng);
  const lats = validPoints.map(([, lat]) => lat);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const lngPadding = Math.max((maxLng - minLng) * 0.35, 0.025);
  const latPadding = Math.max((maxLat - minLat) * 0.35, 0.025);

  return {
    minLng: minLng - lngPadding,
    maxLng: maxLng + lngPadding,
    minLat: minLat - latPadding,
    maxLat: maxLat + latPadding
  };
};

const toPercent = ([lng, lat], bounds) => {
  const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
  const y = 100 - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100;
  return {
    x: Math.min(96, Math.max(4, x)),
    y: Math.min(96, Math.max(4, y))
  };
};

export default function MapPanel({
  drivers = [],
  orders = [],
  selectedOrder,
  height = "420px",
  routeMode = "driverToCustomer",
  showRouteGuide = false,
  onRouteReady
}) {
  const activeOrder = selectedOrder || orders[0];
  const activeDriver = useMemo(() => {
    if (drivers.length) return drivers[0];
    return activeOrder?.assignedDriver || null;
  }, [activeOrder, drivers]);

  const routePoints = useMemo(() => {
    const driverPoint = toPoint(activeDriver?.currentLocation);
    const pickupPoint = toPoint(activeOrder?.pickupLocation);
    const dropPoint = toPoint(activeOrder?.dropLocation);

    if (routeMode === "warehouseToCustomer") {
      return [pickupPoint, dropPoint].filter(Boolean);
    }

    return [driverPoint, pickupPoint, dropPoint].filter(Boolean);
  }, [activeDriver, activeOrder, routeMode]);

  const allMapPoints = useMemo(() => {
    const points = [...routePoints];
    drivers.forEach((driver) => {
      const point = toPoint(driver.currentLocation);
      if (point) points.push(point);
    });
    orders.forEach((order) => {
      const pickup = toPoint(order.pickupLocation);
      const drop = toPoint(order.dropLocation);
      if (pickup) points.push(pickup);
      if (drop) points.push(drop);
    });
    return points;
  }, [drivers, orders, routePoints]);

  const bounds = useMemo(() => makeBounds(allMapPoints), [allMapPoints]);
  const summary = useMemo(() => estimateRouteSummary(routePoints), [routePoints]);
  const routeTitle = routeMode === "warehouseToCustomer" ? "Warehouse to customer route" : "Active delivery route";
  const routeOriginLabel = routeMode === "warehouseToCustomer" ? "Start at warehouse" : "Start from driver GPS";
  const openStreetMapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds.minLng},${bounds.minLat},${bounds.maxLng},${bounds.maxLat}&layer=mapnik`;
  const openStreetMapLink = `https://www.openstreetmap.org/?mlat=${activeOrder?.dropLocation?.lat || DEFAULT_CENTER[1]}&mlon=${activeOrder?.dropLocation?.lng || DEFAULT_CENTER[0]}#map=13/${activeOrder?.dropLocation?.lat || DEFAULT_CENTER[1]}/${activeOrder?.dropLocation?.lng || DEFAULT_CENTER[0]}`;
  const routePath = routePoints.map((point) => {
    const { x, y } = toPercent(point, bounds);
    return `${x},${y}`;
  }).join(" ");

  useEffect(() => {
    if (summary) onRouteReady?.(summary);
  }, [summary, onRouteReady]);

  const Marker = ({ point, className, label, title }) => {
    if (!point) return null;
    const { x, y } = toPercent(point, bounds);
    return (
      <div
        className={`absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-xs font-black shadow-soft ${className}`}
        style={{ left: `${x}%`, top: `${y}%` }}
        title={title}
      >
        {label}
      </div>
    );
  };

  const RouteGuide = () => (
    <div className="grid gap-3 rounded-2xl bg-white/85 p-4 text-jungle shadow-soft backdrop-blur dark:bg-ink/85 dark:text-mint">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Route size={18} />
          <p className="text-sm font-black">{routeTitle}</p>
        </div>
        {summary && (
          <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-jungle">
            {summary.distanceKm} km / {summary.etaMin} min
          </span>
        )}
      </div>
      <div className="grid gap-3 text-sm">
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <span className="mt-1 h-3 w-3 rounded-full bg-jungle ring-4 ring-sage dark:bg-mint dark:ring-white/15" />
          <div>
            <p className="font-black">{routeOriginLabel}</p>
            <p className="text-ink/65 dark:text-white/65">
              {routeMode === "warehouseToCustomer"
                ? activeOrder?.pickupLocation?.address || "Waiting for warehouse location"
                : activeDriver?.currentLocation?.address || activeOrder?.pickupLocation?.address || "Waiting for route origin"}
            </p>
          </div>
        </div>
        <div className="ml-[5px] h-7 border-l-2 border-dashed border-jungle/30 dark:border-mint/35" />
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <span className="mt-1 h-3 w-3 rounded-full bg-honey ring-4 ring-cream dark:ring-white/15" />
          <div>
            <p className="font-black">Deliver to selected customer</p>
            <p className="text-ink/65 dark:text-white/65">{activeOrder?.dropLocation?.address || "Select an assigned customer delivery"}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/5 bg-sage shadow-soft dark:border-white/10 dark:bg-white/10" style={{ minHeight: height }}>
      <iframe
        title={routeTitle}
        src={openStreetMapUrl}
        className="absolute inset-0 h-full w-full border-0"
        style={{ minHeight: height }}
      />
      <div className="absolute inset-0 bg-white/10 dark:bg-ink/15" />
      {routePoints.length >= 2 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={routeTitle}>
          <polyline points={routePath} fill="none" stroke="#11563a" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8" />
          <polyline points={routePath} fill="none" stroke="#69dc58" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" />
        </svg>
      )}
      {drivers.map((driver) => (
        <Marker key={driver._id || driver.user?.name || "driver"} point={toPoint(driver.currentLocation)} className="bg-mint text-jungle" label="D" title={driver.user?.name || "Driver"} />
      ))}
      {orders.map((order) => (
        <div key={order._id || `${order.pickupLocation?.address}-${order.dropLocation?.address}`}>
          <Marker point={toPoint(order.pickupLocation)} className="bg-jungle text-white" label="W" title={`Warehouse: ${order.pickupLocation?.address || ""}`} />
          <Marker point={toPoint(order.dropLocation)} className="bg-honey text-ink" label="C" title={`Customer: ${order.dropLocation?.address || ""}`} />
        </div>
      ))}
      {summary && (
        <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-sm font-bold text-jungle shadow-soft backdrop-blur dark:bg-ink/90 dark:text-mint">
          <MapPinned size={16} />
          <span>{summary.distanceKm} km / {summary.etaMin} min ETA</span>
        </div>
      )}
      <a
        href={openStreetMapLink}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-2xl bg-white/90 text-jungle shadow-soft transition hover:bg-mint dark:bg-ink/90 dark:text-mint"
        title="Open in OpenStreetMap"
      >
        <ExternalLink size={18} />
      </a>
      {showRouteGuide && (
        <div className="absolute right-4 top-4 w-[min(360px,calc(100%-2rem))]">
          <RouteGuide />
        </div>
      )}
    </div>
  );
}
