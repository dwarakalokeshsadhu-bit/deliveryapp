import { asyncHandler } from "../utils/asyncHandler.js";
import { optimizeDriverRoute } from "../services/aiAssignmentService.js";

export const optimizeRoute = asyncHandler(async (req, res) => {
  const route = await optimizeDriverRoute(req.params.driverId);
  res.json({ route });
});
