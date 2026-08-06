const Reservation = require("../models/Reservation");
const { sendReservationEmail } = require("../services/emailService");

// In-memory reservations fallback store with initial demo data
let inMemoryReservations = [
    {
        _id: "res_demo_1",
        userId: "user_demo_1",
        userUsername: "namrata2040",
        userEmail: "namrata@example.com",
        restaurantName: "Royal Spice",
        location: "New York",
        meal: "Dinner",
        date: "2026-08-10",
        time: "7:30 PM",
        guests: 4,
        tableNo: "Table No. 08",
        specialRequests: "Window seat preferred",
        priceEstimate: 120,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    },
    {
        _id: "res_demo_2",
        userId: "user_demo_1",
        userUsername: "namrata2040",
        userEmail: "namrata@example.com",
        restaurantName: "Italian Villa",
        location: "California",
        meal: "Lunch",
        date: "2026-08-12",
        time: "1:00 PM",
        guests: 2,
        tableNo: "Table No. 03",
        specialRequests: "Anniversary celebration",
        priceEstimate: 85,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    }
];

const createReservation = async (req, res) => {
    try {
        const { userId, userUsername, userEmail, restaurantName, location, meal, date, time, guests, tableNo, specialRequests } = req.body;

        if (!restaurantName || !location || !meal || !date || !guests) {
            return res.status(400).send("Missing required reservation fields");
        }

        const resTime = time || "7:30 PM";
        const resTable = tableNo || `Table No. 0${Math.floor(Math.random() * 9) + 1}`;
        const uId = userId || (req.user ? req.user.id : "user_demo_1");
        const uName = userUsername || (req.user ? req.user.username : "namrata2040");
        const uEmail = userEmail || "namrata@example.com";
        const estPrice = Number(guests) * 30;

        // Overbooking / Conflict Check
        try {
            const existingRes = await Reservation.findOne({
                restaurantName,
                date,
                time: resTime,
                tableNo: resTable,
                status: "Confirmed"
            });

            if (existingRes) {
                return res.status(400).json({
                    message: `${resTable} at ${restaurantName} is already reserved for ${date} at ${resTime}. Please select a different table or time slot.`
                });
            }
        } catch (dbErr) {
            // Check in-memory
            const existingMem = inMemoryReservations.find(r => 
                r.restaurantName.toLowerCase() === restaurantName.toLowerCase() &&
                r.date === date &&
                r.time === resTime &&
                r.tableNo === resTable &&
                r.status === "Confirmed"
            );
            if (existingMem) {
                return res.status(400).json({
                    message: `${resTable} at ${restaurantName} is already reserved for ${date} at ${resTime}. Please select a different table or time slot.`
                });
            }
        }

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
                specialRequests: specialRequests || "",
                priceEstimate: estPrice,
                status: "Confirmed"
            });

            await newRes.save();

            // Trigger Email Notification
            sendReservationEmail({
                toEmail: uEmail,
                userName: uName,
                restaurantName,
                date,
                time: resTime,
                guests: Number(guests),
                tableNo: resTable,
                reservationId: newRes._id.toString(),
                type: "CONFIRMATION"
            });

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
                userEmail: uEmail,
                restaurantName,
                location,
                meal,
                date,
                time: resTime,
                guests: Number(guests),
                tableNo: resTable,
                specialRequests: specialRequests || "",
                priceEstimate: estPrice,
                status: "Confirmed",
                createdAt: new Date().toISOString()
            };
            inMemoryReservations.unshift(newResObj);

            // Trigger Email Notification
            sendReservationEmail({
                toEmail: uEmail,
                userName: uName,
                restaurantName,
                date,
                time: resTime,
                guests: Number(guests),
                tableNo: resTable,
                reservationId: newResObj._id,
                type: "CONFIRMATION"
            });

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

// Get All Reservations (Admin API)
const getAllReservations = async (req, res) => {
    try {
        try {
            const reservations = await Reservation.find().sort({ createdAt: -1 });
            if (reservations && reservations.length > 0) {
                return res.status(200).json(reservations);
            }
        } catch (dbErr) {
            // Fallback
        }

        return res.status(200).json(inMemoryReservations);
    } catch (error) {
        console.error("Error fetching all reservations:", error);
        res.status(500).send("Error fetching reservations");
    }
};

// Cancel Reservation (User/Admin)
const cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;

        try {
            const reservation = await Reservation.findById(id);
            if (reservation) {
                reservation.status = "Cancelled";
                await reservation.save();

                sendReservationEmail({
                    toEmail: "customer@example.com",
                    userName: reservation.userUsername,
                    restaurantName: reservation.restaurantName,
                    date: reservation.date,
                    time: reservation.time,
                    guests: reservation.guests,
                    tableNo: reservation.tableNo,
                    reservationId: reservation._id.toString(),
                    type: "CANCELLATION"
                });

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

            sendReservationEmail({
                toEmail: resMem.userEmail || "customer@example.com",
                userName: resMem.userUsername,
                restaurantName: resMem.restaurantName,
                date: resMem.date,
                time: resMem.time,
                guests: resMem.guests,
                tableNo: resMem.tableNo,
                reservationId: resMem._id,
                type: "CANCELLATION"
            });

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

// Update Reservation Status (Admin API)
const updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !["Confirmed", "Cancelled", "Completed"].includes(status)) {
            return res.status(400).send("Invalid status");
        }

        try {
            const reservation = await Reservation.findById(id);
            if (reservation) {
                reservation.status = status;
                await reservation.save();
                return res.status(200).json({
                    message: `Reservation status updated to ${status}`,
                    reservation
                });
            }
        } catch (dbErr) {
            // Fallback
        }

        const resMem = inMemoryReservations.find(r => r._id === id);
        if (resMem) {
            resMem.status = status;
            return res.status(200).json({
                message: `Reservation status updated to ${status}`,
                reservation: resMem
            });
        }

        return res.status(404).send("Reservation not found");
    } catch (error) {
        console.error("Error updating reservation status:", error);
        res.status(500).send("Error updating reservation status");
    }
};

// Delete Reservation (Admin API)
const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;

        try {
            const deleted = await Reservation.findByIdAndDelete(id);
            if (deleted) {
                return res.status(200).json({ message: "Reservation deleted successfully" });
            }
        } catch (dbErr) {
            // Fallback
        }

        const initialLength = inMemoryReservations.length;
        inMemoryReservations = inMemoryReservations.filter(r => r._id !== id);
        if (inMemoryReservations.length < initialLength) {
            return res.status(200).json({ message: "Reservation deleted successfully" });
        }

        return res.status(404).send("Reservation not found");
    } catch (error) {
        console.error("Error deleting reservation:", error);
        res.status(500).send("Error deleting reservation");
    }
};

module.exports = {
    createReservation,
    getUserReservations,
    getAllReservations,
    cancelReservation,
    updateReservationStatus,
    deleteReservation
};
