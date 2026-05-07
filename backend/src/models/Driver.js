import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    address: String,
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 }
  },
  { _id: false }
);

const driverSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    vehicle: {
      type: { type: String, default: "Bike" },
      plateNumber: String,
      capacityKg: { type: Number, default: 20 }
    },
    availability: { type: String, enum: ["available", "busy", "offline"], default: "available" },
    currentLocation: locationSchema,
    activeDeliveries: [{ type: mongoose.Schema.Types.ObjectId, ref: "Order" }],
    rating: { type: Number, default: 4.8 },
    totalDeliveries: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("Driver", driverSchema);
