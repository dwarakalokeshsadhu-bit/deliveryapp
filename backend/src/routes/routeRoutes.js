import express from "express";
import { optimizeRoute } from "../controllers/routeController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:driverId/optimize", protect, authorize("admin", "driver"), optimizeRoute);

export default router;
