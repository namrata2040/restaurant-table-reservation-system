const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => "restaurant_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7)
    },
    name: {
        type: String,
        required: true
    },
    cuisine: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 4.5
    },
    image: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: "Experience fine dining with curated dishes and ambiance."
    },
    capacity: {
        type: Number,
        default: 50
    },
    tablesCount: {
        type: Number,
        default: 12
    },
    phone: {
        type: String,
        default: "+1 (555) 234-5678"
    },
    openingHours: {
        type: String,
        default: "11:00 AM - 11:00 PM"
    }
});

module.exports = mongoose.model("Restaurant", restaurantSchema);
