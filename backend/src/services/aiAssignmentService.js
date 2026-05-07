import Driver from "../models/Driver.js";
import Order from "../models/Order.js";
import Route from "../models/Route.js";
import { detectTrafficLevel, estimateTravelMinutes, haversineKm } from "./geoService.js";

const priorityWeight = { Low: 0.95, Normal: 1, High: 1.15, Urgent: 1.35 };

export const scoreDriverForOrder = (driver, order) => {
  const location = driver.currentLocation || order.pickupLocation;
  const pickupDistance = haversineKm(location, order.pickupLocation);
  const dropDistance = haversineKm(order.pickupLocation, order.dropLocation);
  const load = driver.activeDeliveries?.length || 0;
  const availabilityScore = driver.availability === "available" ? 100 : driver.availability === "busy" ? 45 : 0;
  const distanceScore = Math.max(0, 100 - pickupDistance * 8);
  const workloadScore = Math.max(0, 100 - load * 22);
  const ratingScore = (driver.rating || 4) * 18;
  const completionMinutes = estimateTravelMinutes(pickupDistance + dropDistance, detectTrafficLevel(dropDistance, load));

  // Weighted scoring uses measurable inputs, not random choices: nearest available drivers with lower workload win.
  const score =
    availabilityScore * 0.32 +
    distanceScore * 0.28 +
    workloadScore * 0.22 +
    ratingScore * 0.1 +
    Math.max(0, 100 - completionMinutes) * 0.08;

  return {
    driver,
    score: Math.round(score * priorityWeight[order.priority]),
    pickupDistanceKm: Number(pickupDistance.toFixed(2)),
    estimatedCompletionMin: completionMinutes,
    load,
    overloaded: load >= 4
  };
};

export const suggestBestDriver = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new Error("Order not found");
  const drivers = await Driver.find().populate("user", "name email phone avatarUrl");
  const ranked = drivers
    .map((driver) => scoreDriverForOrder(driver, order))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  return { order, ranked, recommendation: ranked[0] || null };
};

export const assignBestDriver = async (orderId) => {
  const { order, recommendation, ranked } = await suggestBestDriver(orderId);
  if (!recommendation) throw new Error("No available driver could be assigned");

  order.assignedDriver = recommendation.driver._id;
  order.deliveryStatus = "Assigned";
  order.distanceKm = haversineKm(order.pickupLocation, order.dropLocation);
  order.delayRisk = predictDelayRisk(order, recommendation.driver);
  order.eta = new Date(Date.now() + recommendation.estimatedCompletionMin * 60 * 1000);
  order.statusTimeline.push({ status: "Assigned", note: "Smart assignment completed" });
  await order.save();

  await Driver.findByIdAndUpdate(recommendation.driver._id, {
    $addToSet: { activeDeliveries: order._id },
    availability: recommendation.load >= 3 ? "busy" : "available"
  });

  return { order, recommendation, ranked };
};

export const predictDelayRisk = (order, driver) => {
  const distance = haversineKm(order.pickupLocation, order.dropLocation);
  const load = driver.activeDeliveries?.length || 0;
  const priorityFactor = order.priority === "Urgent" ? -10 : order.priority === "High" ? -5 : 0;
  const traffic = detectTrafficLevel(distance, load);
  const trafficRisk = traffic === "heavy" ? 38 : traffic === "moderate" ? 20 : 8;
  const packageRisk = order.packageDetails?.fragile ? 8 : 0;
  return Math.min(95, Math.max(2, Math.round(trafficRisk + load * 12 + distance * 1.2 + packageRisk + priorityFactor)));
};

export const optimizeDriverRoute = async (driverId) => {
  const driver = await Driver.findById(driverId);
  if (!driver) throw new Error("Driver not found");
  const orders = await Order.find({
    assignedDriver: driverId,
    deliveryStatus: { $in: ["Assigned", "Picked Up", "In Transit"] }
  });

  let current = driver.currentLocation || { lat: 0, lng: 0 };
  const remaining = [...orders];
  const stops = [];
  let totalDistanceKm = 0;

  // Greedy nearest-neighbor sequencing is simple, deterministic, and effective for short local delivery batches.
  while (remaining.length) {
    remaining.sort((a, b) => haversineKm(current, a.dropLocation) - haversineKm(current, b.dropLocation));
    const next = remaining.shift();
    const distance = haversineKm(current, next.dropLocation);
    totalDistanceKm += distance;
    current = next.dropLocation;
    stops.push({
      order: next._id,
      location: next.dropLocation,
      sequence: stops.length + 1,
      eta: new Date(Date.now() + estimateTravelMinutes(totalDistanceKm) * 60 * 1000)
    });
  }

  const trafficLevel = detectTrafficLevel(totalDistanceKm, orders.length);
  const route = await Route.findOneAndUpdate(
    { driver: driverId },
    {
      driver: driverId,
      stops,
      optimizedSequence: stops.map((stop) => stop.order),
      totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
      estimatedTimeMin: estimateTravelMinutes(totalDistanceKm, trafficLevel),
      trafficLevel
    },
    { new: true, upsert: true }
  ).populate("stops.order");

  return route;
};
