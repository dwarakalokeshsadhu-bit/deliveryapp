import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    address: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pickupLocation: locationSchema,
    dropLocation: locationSchema,
    packageDetails: {
      description: { type: String, required: true },
      weightKg: { type: Number, default: 1 },
      fragile: { type: Boolean, default: false }
    },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    deliveryStatus: {
      type: String,
      enum: ["Pending", "Assigned", "Picked Up", "In Transit", "Delivered", "Cancelled"],
      default: "Pending"
    },
    priority: { type: String, enum: ["Low", "Normal", "High", "Urgent"], default: "Normal" },
    eta: Date,
    distanceKm: Number,
    delayRisk: { type: Number, default: 0 },
    statusTimeline: [
      {
        status: String,
        note: String,
        at: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
