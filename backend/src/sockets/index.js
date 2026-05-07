import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Driver from "../models/Driver.js";

const registerSocketHandlers = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Socket auth token required"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await User.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user._id}`);

    socket.on("order:join", (orderId) => socket.join(`order:${orderId}`));

    socket.on("driver:location", async (payload) => {
      if (socket.user.role !== "driver") return;
      const driver = await Driver.findOneAndUpdate(
        { user: socket.user._id },
        { currentLocation: payload, availability: "available" },
        { new: true }
      ).populate("user", "name phone avatarUrl");
      if (driver) io.emit("driver:location", { driverId: driver._id, location: payload, driver });
    });

    socket.on("route:update", (payload) => io.emit("route:update", payload));
  });
};

export default registerSocketHandlers;
