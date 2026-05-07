import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Driver from "../models/Driver.js";
import Order from "../models/Order.js";

dotenv.config();

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Driver.deleteMany(), Order.deleteMany()]);

  const [admin, customer, driverUser1, driverUser2] = await User.create([
    { name: "Project Admin", email: "admin@smartdelivery.dev", password: "password123", role: "admin", phone: "9000000001" },
    { name: "Sample Customer", email: "customer@smartdelivery.dev", password: "password123", role: "customer", phone: "9000000002" },
    { name: "Aarav Driver", email: "driver@smartdelivery.dev", password: "password123", role: "driver", phone: "9000000003" },
    { name: "Maya Driver", email: "maya@smartdelivery.dev", password: "password123", role: "driver", phone: "9000000004" }
  ]);

  const [driver1, driver2] = await Driver.create([
    {
      user: driverUser1._id,
      vehicle: { type: "Scooter", plateNumber: "TN 01 AI 1024", capacityKg: 18 },
      currentLocation: { address: "T Nagar, Chennai", lat: 13.0418, lng: 80.2341 },
      availability: "available"
    },
    {
      user: driverUser2._id,
      vehicle: { type: "Bike", plateNumber: "TN 02 ML 2048", capacityKg: 22 },
      currentLocation: { address: "Anna Nagar, Chennai", lat: 13.085, lng: 80.2101 },
      availability: "busy"
    }
  ]);

  const order = await Order.create({
    customer: customer._id,
    pickupLocation: { address: "Guindy, Chennai", lat: 13.0102, lng: 80.2157 },
    dropLocation: { address: "Velachery, Chennai", lat: 12.9815, lng: 80.218 },
    packageDetails: { description: "Electronics parcel", weightKg: 2, fragile: true },
    priority: "High",
    assignedDriver: driver1._id,
    deliveryStatus: "Assigned",
    distanceKm: 4.1,
    delayRisk: 24,
    eta: new Date(Date.now() + 28 * 60 * 1000),
    statusTimeline: [{ status: "Pending", note: "Created from seed" }, { status: "Assigned", note: "Assigned to Aarav" }]
  });

  driver1.activeDeliveries = [order._id];
  await driver1.save();

  console.log("Seed complete");
  console.log("Admin: admin@smartdelivery.dev / password123");
  console.log("Driver: driver@smartdelivery.dev / password123");
  console.log("Customer: customer@smartdelivery.dev / password123");
  console.log(`Admin user id: ${admin._id}, backup driver: ${driver2._id}`);
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
