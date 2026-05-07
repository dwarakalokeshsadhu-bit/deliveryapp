import Order from "../models/Order.js";
import Driver from "../models/Driver.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboardAnalytics = asyncHandler(async (_req, res) => {
  const [totalOrders, deliveredOrders, pendingOrders, activeDrivers, delayedDeliveries, orders, drivers] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ deliveryStatus: "Delivered" }),
    Order.countDocuments({ deliveryStatus: { $in: ["Pending", "Assigned"] } }),
    Driver.countDocuments({ availability: { $ne: "offline" } }),
    Order.countDocuments({ delayRisk: { $gte: 65 }, deliveryStatus: { $ne: "Delivered" } }),
    Order.find().select("distanceKm delayRisk deliveryStatus createdAt"),
    Driver.find().populate("user", "name")
  ]);

  const averageDistance = orders.length ? orders.reduce((sum, order) => sum + (order.distanceKm || 0), 0) / orders.length : 0;
  const routeEfficiency = Math.max(48, Math.round(96 - averageDistance * 1.8 - delayedDeliveries * 1.5));

  res.json({
    totals: { totalOrders, deliveredOrders, pendingOrders, activeDrivers, delayedDeliveries, routeEfficiency },
    driverWorkload: drivers.map((driver) => ({
      id: driver._id,
      name: driver.user?.name || "Driver",
      activeDeliveries: driver.activeDeliveries.length,
      overloaded: driver.activeDeliveries.length >= 4
    })),
    statusBreakdown: {
      deliveredOrders,
      pendingOrders,
      activeOrders: totalOrders - deliveredOrders - pendingOrders
    }
  });
});
