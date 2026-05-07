import Driver from "../models/Driver.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listDrivers = asyncHandler(async (req, res) => {
  const { search = "", availability } = req.query;
  const userQuery = search ? { name: new RegExp(search, "i") } : {};
  const users = search ? await User.find({ ...userQuery, role: "driver" }).select("_id") : null;
  const query = {
    ...(availability ? { availability } : {}),
    ...(users ? { user: { $in: users.map((user) => user._id) } } : {})
  };
  const drivers = await Driver.find(query).populate("user", "name email phone avatarUrl").populate("activeDeliveries");
  res.json({ drivers });
});

export const createDriver = asyncHandler(async (req, res) => {
  const { name, email, password, phone, vehicle } = req.body;
  const user = await User.create({ name, email, password, phone, role: "driver" });
  const driver = await Driver.create({ user: user._id, vehicle });
  res.status(201).json({ driver: await driver.populate("user", "name email phone avatarUrl") });
});

export const updateDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
    "user",
    "name email phone avatarUrl"
  );
  if (!driver) {
    res.status(404);
    throw new Error("Driver not found");
  }
  res.json({ driver });
});

export const deleteDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) {
    res.status(404);
    throw new Error("Driver not found");
  }
  await User.findByIdAndDelete(driver.user);
  await driver.deleteOne();
  res.json({ message: "Driver deleted" });
});

export const myDeliveries = asyncHandler(async (req, res) => {
  const driver = await Driver.findOne({ user: req.user._id });
  const orders = await Order.find({ assignedDriver: driver?._id }).populate("customer", "name phone email avatarUrl");
  res.json({ orders });
});
