const mongoose = require("mongoose");

let isMongoConnected = false;

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/restaurantDB", {
            serverSelectionTimeoutMS: 2000
        });
        isMongoConnected = true;
        console.log("MongoDB Connected Successfully");
    } catch (err) {
        console.log("MongoDB Connection Error / Offline. Using in-memory fallback store:", err.message);
        isMongoConnected = false;
    }
};

const getIsMongoConnected = () => isMongoConnected;

module.exports = connectDB;
module.exports.getIsMongoConnected = getIsMongoConnected;