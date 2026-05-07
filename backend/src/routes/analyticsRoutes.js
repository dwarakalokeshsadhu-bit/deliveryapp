import express from "express";
import { dashboardAnalytics } from "../controllers/analyticsController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("admin"), dashboardAnalytics);

export default router;
