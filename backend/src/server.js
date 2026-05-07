import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import { setIO } from "./sockets/io.js";
import registerSocketHandlers from "./sockets/index.js";

dotenv.config();

const PORT = process.env.PORT || 5001;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((origin) => origin.trim()),
    credentials: true
  }
});

setIO(io);
registerSocketHandlers(io);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
});
