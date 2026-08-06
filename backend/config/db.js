const mongoose = require("mongoose");

let isMongoConnected = false;

// Disable Mongoose command buffering so queries don't hang for 10 seconds when offline
mongoose.set("bufferCommands", false);

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restaurantDB";
    try {
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 2000,
            connectTimeoutMS: 2000
        });
        isMongoConnected = true;
        console.log("MongoDB Connected Successfully to:", mongoURI.replace(/\/\/[^:]+:[^@]+@/, "//***:***@"));
    } catch (err) {
        console.log("MongoDB Connection Error / Offline. Using in-memory fallback store:", err.message);
        isMongoConnected = false;
    }
};

const getIsMongoConnected = () => isMongoConnected && mongoose.connection.readyState === 1;

module.exports = connectDB;
module.exports.getIsMongoConnected = getIsMongoConnected;