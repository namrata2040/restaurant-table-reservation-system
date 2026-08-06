const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const app = express();

// Security HTTP Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

// CORS Headers
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json({ limit: "1mb" }));

// Rate Limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 login/signup attempts per 15 min
  message: { message: "Too many authentication requests from this IP. Please try again after 15 minutes." }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { message: "Too many requests from this IP. Please try again later." }
});

app.use("/users/login", authLimiter);
app.use("/users/signup", authLimiter);
app.use("/api", apiLimiter);

connectDB();

const userRoutes = require("./routes/userRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");

// Serve frontend static build if available
app.use(express.static(path.join(__dirname, "../frontend/dist")));

app.use("/users", userRoutes);
app.use("/reservations", reservationRoutes);
app.use("/restaurants", restaurantRoutes);

app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Restaurant Management Server Running", timestamp: new Date().toISOString() });
});

// Fallback to index.html for single page app routing
app.use((req, res) => {
    const indexPath = path.join(__dirname, "../frontend/dist/index.html");
    res.sendFile(indexPath, (err) => {
        if (err) {
            res.send("Restaurant Management API Server Running");
        }
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});