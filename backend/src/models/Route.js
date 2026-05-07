import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    location: {
      address: String,
      lat: Number,
      lng: Number
    },
    sequence: Number,
    eta: Date
  },
  { _id: false }
);

const routeSchema = new mongoose.Schema(
  {
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", required: true },
    stops: [stopSchema],
    optimizedSequence: [{ type: mongoose.Schema.Types.ObjectId, ref: "Order" }],
    totalDistanceKm: { type: Number, default: 0 },
    estimatedTimeMin: { type: Number, default: 0 },
    trafficLevel: { type: String, enum: ["low", "moderate", "heavy"], default: "moderate" }
  },
  { timestamps: true }
);

export default mongoose.model("Route", routeSchema);
