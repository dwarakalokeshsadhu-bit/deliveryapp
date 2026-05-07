import express from "express";
import passport from "../config/passport.js";
import { googleCallback, login, logout, me, register, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";
import { validate } from "../middleware/validate.js";
import { loginRules, registerRules } from "../validators/authValidators.js";

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Create an account with hashed password and JWT response.
 */
router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.put("/profile", protect, uploadAvatar.single("avatar"), updateProfile);
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));
router.get("/google/callback", passport.authenticate("google", { session: false }), googleCallback);

export default router;
