const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    userUsername: {
        type: String,
        required: true
    },
    restaurantName: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    meal: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        default: "7:30 PM"
    },
    guests: {
        type: Number,
        required: true
    },
    tableNo: {
        type: String,
        default: "Table 08"
    },
    specialRequests: {
        type: String,
        default: ""
    },
    priceEstimate: {
        type: Number,
        default: 45
    },
    status: {
        type: String,
        enum: ["Confirmed", "Cancelled", "Completed"],
        default: "Confirmed"
    }
}, { timestamps: true });

module.exports = mongoose.model("Reservation", reservationSchema);
