import express from "express";
import { createDriver, deleteDriver, listDrivers, myDeliveries, updateDriver } from "../controllers/driverController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/me/deliveries", authorize("driver"), myDeliveries);
router.route("/").get(authorize("admin"), listDrivers).post(authorize("admin"), createDriver);
router.route("/:id").put(authorize("admin"), updateDriver).delete(authorize("admin"), deleteDriver);

export default router;
