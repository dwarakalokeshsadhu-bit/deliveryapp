import Notification from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const myNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort("-createdAt").limit(30);
  res.json({ notifications });
});

export const markRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ message: "Notification marked as read" });
});
