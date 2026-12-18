
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes & Middleware
const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const salesRoutes = require("./routes/salesRoutes");
const wastageRoutes = require("./routes/wastageRoutes");
const reportRoutes = require("./routes/reportRoutes");
const { requireAuth } = require("./middleware/auth");

// Connect Routes
app.use("/api/auth", authRoutes);
app.use("/api/food", requireAuth, foodRoutes);
app.use("/api/sales", requireAuth, salesRoutes);
app.use("/api/wastage", requireAuth, wastageRoutes);
app.use("/api/reports", requireAuth, reportRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Canteen Backend Running Successfully!");
});

// Test Route
app.get("/api/test", (req, res) => {
    res.json({
        message: "Engine 2 Backend API is working!"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
