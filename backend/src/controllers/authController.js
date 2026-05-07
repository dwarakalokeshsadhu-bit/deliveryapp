import User from "../models/User.js";
import Driver from "../models/Driver.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";

const authResponse = (user) => ({
  token: signToken(user),
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl
  }
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = "customer", phone } = req.body;
  if (await User.findOne({ email })) {
    res.status(409);
    throw new Error("Email already registered");
  }
  const user = await User.create({ name, email, password, role, phone });
  if (role === "driver") await Driver.create({ user: user._id });
  res.status(201).json(authResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }
  res.json(authResponse(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = { name: req.body.name, phone: req.body.phone };
  if (req.file) updates.avatarUrl = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
  res.json({ user });
});

export const googleCallback = asyncHandler(async (req, res) => {
  const payload = authResponse(req.user);
  const redirect = `${process.env.CLIENT_URL}/oauth-success?token=${payload.token}`;
  res.redirect(redirect);
});

export const logout = asyncHandler(async (req, res) => {
  // For JWT-based authentication, logout is primarily handled on the client-side
  // by removing the token from storage. This endpoint provides a server-side
  // confirmation for consistency and potential future token blacklisting.
  res.json({ message: "Logged out successfully" });
});
