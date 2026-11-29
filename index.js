// server/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import Routes
const userRoutes = require("./routes/user.routes");
const equipmentRoutes = require("./routes/equipment.routes");
const rentalBookingRoutes = require("./routes/rental-booking.routes");
const rentalFavoriteRoutes = require("./routes/rental-favorite.routes");
const rentalPaymentRoutes = require("./routes/rental-payment.routes");
const rentalAnalyticsRoutes = require("./routes/rental-analytics.routes");

const app = express();


app.set("trust proxy", 1);


app.use(
  cors({
    origin: [
      "https://saaikot-equipment-rental-client.vercel.app", 
      "http://localhost:3001", 
      "http://localhost:3000"
    ],
    credentials: true,
  })
);


app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    res.status(503).json({ message: "Database unavailable" });
  }
});


app.use("/api/payments", rentalPaymentRoutes);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "RentEasy API is running" });
});

app.use("/api/users", userRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/bookings", rentalBookingRoutes);
app.use("/api/favorites", rentalFavoriteRoutes);
app.use("/api/analytics", rentalAnalyticsRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;