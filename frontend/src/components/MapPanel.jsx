import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { MapPinned, Navigation, PackageCheck, Route, Warehouse } from "lucide-react";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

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

const makeMarker = (className, label) => {
  const el = document.createElement("div");
  el.className = `grid h-9 w-9 place-items-center rounded-full border-2 border-white text-xs font-black shadow-lg ${className}`;
  el.textContent = label;
  return el;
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
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const [routeSummary, setRouteSummary] = useState(null);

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

    const points = [];
    if (driverPoint) points.push(driverPoint);
    if (pickupPoint) points.push(pickupPoint);
    if (dropPoint) points.push(dropPoint);
    return points;
  }, [activeDriver, activeOrder, routeMode]);

  const fallbackSummary = useMemo(() => estimateRouteSummary(routePoints), [routePoints]);

  useEffect(() => {
    setRouteSummary(null);
    if (!mapboxgl.accessToken && fallbackSummary) onRouteReady?.(fallbackSummary);
  }, [fallbackSummary, onRouteReady]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !mapboxgl.accessToken) return;
    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [80.226, 13.03],
      zoom: 11
    });
    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    const markers = [];
    const bounds = new mapboxgl.LngLatBounds();

    drivers.forEach((driver) => {
      const point = toPoint(driver.currentLocation);
      if (!point) return;
      bounds.extend(point);
      markers.push(
        new mapboxgl.Marker(makeMarker("bg-mint text-jungle", "D"))
          .setLngLat(point)
          .setPopup(new mapboxgl.Popup().setText(driver.user?.name || "Driver"))
          .addTo(mapRef.current)
      );
    });

    orders.forEach((order) => {
      const pickup = toPoint(order.pickupLocation);
      const drop = toPoint(order.dropLocation);
      if (pickup) {
        bounds.extend(pickup);
        markers.push(
          new mapboxgl.Marker(makeMarker("bg-jungle text-white", "W"))
            .setLngLat(pickup)
            .setPopup(new mapboxgl.Popup().setText(`Warehouse: ${order.pickupLocation.address}`))
            .addTo(mapRef.current)
        );
      }
      if (drop) {
        bounds.extend(drop);
        markers.push(
          new mapboxgl.Marker(makeMarker("bg-honey text-ink", "C"))
            .setLngLat(drop)
            .setPopup(new mapboxgl.Popup().setText(`Drop: ${order.dropLocation.address}`))
            .addTo(mapRef.current)
        );
      }
    });

    if (!bounds.isEmpty()) mapRef.current.fitBounds(bounds, { padding: 70, maxZoom: 13, duration: 700 });
    return () => markers.forEach((marker) => marker.remove());
  }, [drivers, orders]);

  useEffect(() => {
    if (!mapRef.current || routePoints.length < 2) return;
    const map = mapRef.current;
    const sourceId = "active-delivery-route";

    const drawRoute = (coordinates) => {
      const geojson = {
        type: "Feature",
        geometry: { type: "LineString", coordinates },
        properties: {}
      };
      if (map.getSource(sourceId)) {
        map.getSource(sourceId).setData(geojson);
      } else {
        map.addSource(sourceId, { type: "geojson", data: geojson });
        map.addLayer({
          id: sourceId,
          type: "line",
          source: sourceId,
          paint: { "line-color": "#11563a", "line-width": 5, "line-opacity": 0.9 }
        });
      }
    };

    const updateRoute = async () => {
      try {
        const coordinates = routePoints.map((point) => point.join(",")).join(";");
        const response = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${coordinates}?geometries=geojson&overview=full&access_token=${mapboxgl.accessToken}`
        );
        const data = await response.json();
        const route = data.routes?.[0];
        if (!route) throw new Error("No Mapbox route returned");
        drawRoute(route.geometry.coordinates);
        const summary = {
          distanceKm: Number((route.distance / 1000).toFixed(1)),
          etaMin: Math.max(1, Math.round(route.duration / 60))
        };
        setRouteSummary(summary);
        onRouteReady?.(summary);
      } catch {
        drawRoute(routePoints);
        setRouteSummary(fallbackSummary);
        if (fallbackSummary) onRouteReady?.(fallbackSummary);
      }
    };

    if (map.loaded()) updateRoute();
    else map.once("load", updateRoute);
  }, [routePoints, fallbackSummary, onRouteReady]);

  const summary = routeSummary || fallbackSummary;
  const routeTitle = routeMode === "warehouseToCustomer" ? "Warehouse to customer route" : "Active delivery route";
  const routeOriginLabel = routeMode === "warehouseToCustomer" ? "Start at warehouse" : "Start from driver GPS";

  const RouteGuide = () => (
    <div className="grid gap-3 rounded-2xl bg-white/80 p-4 text-jungle shadow-soft backdrop-blur dark:bg-ink/85 dark:text-mint">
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

  if (!mapboxgl.accessToken) {
    return (
      <div className="rounded-2xl border border-dashed border-jungle/30 bg-sage p-5 text-jungle dark:bg-white/10 dark:text-mint" style={{ minHeight: height }}>
        <div className="flex h-full min-h-[320px] flex-col justify-between gap-5">
          <div>
            <p className="font-black">Map preview mode</p>
            <p className="mt-2 text-sm">Add `VITE_MAPBOX_TOKEN` for interactive map tiles, traffic routing, and live turn-by-turn paths.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
            <div className="relative min-h-[210px] overflow-hidden rounded-2xl bg-white/65 p-4 dark:bg-ink/70">
              <div className="absolute left-8 top-8 h-28 w-28 rounded-full border border-jungle/10" />
              <div className="absolute bottom-7 right-7 h-32 w-32 rounded-full border border-honey/30" />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 320 220" role="img" aria-label={routeTitle}>
                <path d="M66 152 C108 78, 170 76, 248 62" fill="none" stroke="#11563a" strokeDasharray="10 8" strokeLinecap="round" strokeWidth="8" />
                <path d="M66 152 C108 78, 170 76, 248 62" fill="none" stroke="#69dc58" strokeLinecap="round" strokeWidth="3" />
              </svg>
              <div className="absolute bottom-12 left-9 grid h-11 w-11 place-items-center rounded-full bg-jungle text-xs font-black text-white ring-4 ring-white dark:ring-ink">
                W
              </div>
              <div className="absolute right-10 top-10 grid h-11 w-11 place-items-center rounded-full bg-honey text-xs font-black text-ink ring-4 ring-white dark:ring-ink">
                C
              </div>
              {summary && (
                <div className="absolute bottom-4 right-4 rounded-xl bg-white/90 px-3 py-2 text-xs font-black text-jungle shadow-soft dark:bg-ink/90 dark:text-mint">
                  {summary.distanceKm} km / {summary.etaMin} min
                </div>
              )}
            </div>
            <div className="grid gap-3">
              {showRouteGuide && <RouteGuide />}
            <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-4 dark:bg-ink/70">
              <Navigation size={20} />
              <div><p className="font-black">Driver</p><p className="text-sm">{activeDriver?.currentLocation?.address || "Waiting for live GPS"}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-4 dark:bg-ink/70">
              <Warehouse size={20} />
              <div><p className="font-black">Warehouse / Pickup</p><p className="text-sm">{activeOrder?.pickupLocation?.address || "No pickup selected"}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-4 dark:bg-ink/70">
              <PackageCheck size={20} />
              <div><p className="font-black">Customer Drop</p><p className="text-sm">{activeOrder?.dropLocation?.address || "No drop selected"}</p></div>
            </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/5 shadow-soft dark:border-white/10">
      <div ref={containerRef} style={{ height }} />
      {summary && (
        <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-sm font-bold text-jungle shadow-soft backdrop-blur dark:bg-ink/90 dark:text-mint">
          <MapPinned size={16} />
          <span>{summary.distanceKm} km / {summary.etaMin} min ETA</span>
        </div>
      )}
      {showRouteGuide && (
        <div className="absolute right-4 top-4 w-[min(360px,calc(100%-2rem))]">
          <RouteGuide />
        </div>
      )}
    </div>
  );
}
