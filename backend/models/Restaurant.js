const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema({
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
    }
});

module.exports = mongoose.model("Restaurant", restaurantSchema);
