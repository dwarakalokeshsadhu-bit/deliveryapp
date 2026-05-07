import Notification from "../models/Notification.js";

export const createNotification = async ({ user, title, message, type = "order", io }) => {
  const notification = await Notification.create({ user, title, message, type });
  if (io) io.to(`user:${user}`).emit("notification:new", notification);
  return notification;
};
