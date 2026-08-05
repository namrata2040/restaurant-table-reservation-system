const Reservation = require("../models/Reservation");

// In-memory reservations fallback store with initial demo data
let inMemoryReservations = [
    {
        _id: "res_demo_1",
        userId: "user_demo_1",
        userUsername: "namrata2040",
        restaurantName: "Royal Spice",
        location: "New York",
        meal: "Dinner",
        date: "2026-07-25",
        time: "7:30 PM",
        guests: 4,
        tableNo: "Table No. 08",
        status: "Confirmed"
    }
];

const createReservation = async (req, res) => {
    try {
        const { userId, userUsername, restaurantName, location, meal, date, time, guests, tableNo } = req.body;

        if (!restaurantName || !location || !meal || !date || !guests) {
            return res.status(400).send("Missing required reservation fields");
        }

        const resTime = time || "7:30 PM";
        const resTable = tableNo || `Table No. 0${Math.floor(Math.random() * 9) + 1}`;
        const uId = userId || "guest_user";
        const uName = userUsername || "Guest";

        try {
            const newRes = new Reservation({
                userId: uId,
                userUsername: uName,
                restaurantName,
                location,
                meal,
                date,
                time: resTime,
                guests: Number(guests),
                tableNo: resTable,
                status: "Confirmed"
            });

            await newRes.save();
            return res.status(201).json({
                message: "Reservation created successfully",
                reservation: newRes
            });
        } catch (dbErr) {
            console.log("Using in-memory store for reservation creation");
            const newResObj = {
                _id: "res_" + Date.now(),
                userId: uId,
                userUsername: uName,
                restaurantName,
                location,
                meal,
                date,
                time: resTime,
                guests: Number(guests),
                tableNo: resTable,
                status: "Confirmed"
            };
            inMemoryReservations.push(newResObj);

            return res.status(201).json({
                message: "Reservation created successfully",
                reservation: newResObj
            });
        }
    } catch (error) {
        console.error("Error creating reservation:", error);
        res.status(500).send("Server Error while creating reservation");
    }
};

const getUserReservations = async (req, res) => {
    try {
        const { userId } = req.params;

        try {
            const reservations = await Reservation.find({ userId }).sort({ createdAt: -1 });
            if (reservations && reservations.length > 0) {
                return res.status(200).json(reservations);
            }
        } catch (dbErr) {
            // Fallback
        }

        const userRes = inMemoryReservations.filter(r => r.userId === userId || userId === "guest_user" || r.userId === "user_demo_1");
        return res.status(200).json(userRes);

    } catch (error) {
        console.error("Error fetching user reservations:", error);
        res.status(500).send("Error fetching reservations");
    }
};

const cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;

        try {
            const reservation = await Reservation.findById(id);
            if (reservation) {
                reservation.status = "Cancelled";
                await reservation.save();
                return res.status(200).json({
                    message: "Reservation cancelled successfully",
                    reservation
                });
            }
        } catch (dbErr) {
            // Fallback
        }

        const resMem = inMemoryReservations.find(r => r._id === id);
        if (resMem) {
            resMem.status = "Cancelled";
            return res.status(200).json({
                message: "Reservation cancelled successfully",
                reservation: resMem
            });
        }

        return res.status(404).send("Reservation not found");

    } catch (error) {
        console.error("Error cancelling reservation:", error);
        res.status(500).send("Error cancelling reservation");
    }
};

module.exports = {
    createReservation,
    getUserReservations,
    cancelReservation
};
