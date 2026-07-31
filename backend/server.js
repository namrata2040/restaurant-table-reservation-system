const express = require("express");
const path = require("path");
const connectDB = require("./config/db");

const app = express();

app.use(express.json());

connectDB();

const userRoutes = require("./routes/userRoutes");

app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/users", userRoutes);

app.get("/", (req, res) => {
    res.send("Restaurant Management Server Running");
});

app.listen(5000, () => {
    console.log("Server started on port 5000");
});