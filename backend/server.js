const express = require("express");
const path = require("path");
const connectDB = require("./config/db");

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

connectDB();

const userRoutes = require("./routes/userRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");

app.use(express.static(path.join(__dirname, "../frontend/dist")));
app.use("/users", userRoutes);
app.use("/reservations", reservationRoutes);
app.use("/restaurants", restaurantRoutes);

app.get("/", (req, res) => {
    res.send("Restaurant Management Server Running");
});

app.listen(5000, () => {
    console.log("Server started on port 5000");
});