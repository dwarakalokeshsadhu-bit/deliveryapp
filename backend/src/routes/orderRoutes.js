import express from "express";
import {
  assignDriver,
  autoAssign,
  createOrder,
  deleteOrder,
  listOrders,
  suggestAssignment,
  updateOrder,
  updateStatus
} from "../controllers/orderController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { orderRules } from "../validators/orderValidators.js";

const router = express.Router();

router.use(protect);
router.route("/").get(listOrders).post(authorize("admin", "customer"), orderRules, validate, createOrder);
router.get("/:id/suggest-assignment", authorize("admin"), suggestAssignment);
router.post("/:id/auto-assign", authorize("admin"), autoAssign);
router.post("/:id/assign", authorize("admin"), assignDriver);
router.patch("/:id/status", authorize("admin", "driver"), updateStatus);
router.route("/:id").put(authorize("admin"), updateOrder).delete(authorize("admin"), deleteOrder);

export default router;
