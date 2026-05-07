import Order from "../models/Order.js";
import Driver from "../models/Driver.js";
import { getIO } from "../sockets/io.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assignBestDriver, suggestBestDriver, predictDelayRisk } from "../services/aiAssignmentService.js";
import { haversineKm, estimateTravelMinutes, detectTrafficLevel } from "../services/geoService.js";
import { createNotification } from "../services/notificationService.js";

export const listOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 10), 50);
  const query = {
    ...(req.query.status ? { deliveryStatus: req.query.status } : {}),
    ...(req.user.role === "customer" ? { customer: req.user._id } : {})
  };
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("customer", "name email phone avatarUrl")
      .populate({ path: "assignedDriver", populate: { path: "user", select: "name phone avatarUrl" } })
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(query)
  ]);
  res.json({ orders, page, pages: Math.ceil(total / limit), total });
});

export const createOrder = asyncHandler(async (req, res) => {
  const data = { ...req.body, customer: req.body.customer || req.user._id };
  const distance = haversineKm(data.pickupLocation, data.dropLocation);
  const order = await Order.create({
    ...data,
    distanceKm: Number(distance.toFixed(2)),
    eta: new Date(Date.now() + estimateTravelMinutes(distance) * 60 * 1000),
    statusTimeline: [{ status: "Pending", note: "Order request created" }]
  });
  const io = getIO();
  io.emit("order:new", order);
  res.status(201).json({ order });
});

export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  const io = getIO();
  io.to(`order:${order._id}`).emit("order:updated", order);
  res.json({ order });
});

export const deleteOrder = asyncHandler(async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.json({ message: "Order deleted" });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  order.deliveryStatus = req.body.status;
  order.statusTimeline.push({ status: req.body.status, note: req.body.note || "Status updated" });
  if (["Delivered", "Cancelled"].includes(req.body.status) && order.assignedDriver) {
    await Driver.findByIdAndUpdate(order.assignedDriver, {
      $pull: { activeDeliveries: order._id },
      ...(req.body.status === "Delivered" ? { $inc: { totalDeliveries: 1 } } : {})
    });
  }
  await order.save();
  const io = getIO();
  await createNotification({
    user: order.customer,
    title: "Delivery status updated",
    message: `Your order is now ${order.deliveryStatus}`,
    io
  });
  io.emit("order:status", order);
  res.json({ order });
});

export const suggestAssignment = asyncHandler(async (req, res) => {
  const result = await suggestBestDriver(req.params.id);
  res.json(result);
});

export const autoAssign = asyncHandler(async (req, res) => {
  const result = await assignBestDriver(req.params.id);
  const io = getIO();
  await createNotification({
    user: result.order.customer,
    title: "Driver assigned",
    message: "A delivery partner has been assigned to your order.",
    io
  });
  io.emit("order:assigned", result.order);
  res.json(result);
});

export const assignDriver = asyncHandler(async (req, res) => {
  const { driverId } = req.body;
  const order = await Order.findById(req.params.id);
  const driver = await Driver.findById(driverId);
  if (!order || !driver) {
    res.status(404);
    throw new Error("Order or driver not found");
  }
  order.assignedDriver = driverId;
  order.deliveryStatus = "Assigned";
  order.delayRisk = predictDelayRisk(order, driver);
  order.eta = new Date(Date.now() + estimateTravelMinutes(order.distanceKm || 5, detectTrafficLevel(order.distanceKm || 5)) * 60 * 1000);
  order.statusTimeline.push({ status: "Assigned", note: "Manually assigned by admin" });
  await order.save();
  await Driver.findByIdAndUpdate(driverId, { $addToSet: { activeDeliveries: order._id } });
  const io = getIO();
  io.emit("order:assigned", order);
  res.json({ order });
});
