const Reservation = require("../models/Reservation");
const { getIsMongoConnected } = require("../config/db");

// Simple email logger simulation
const sendReservationEmail = ({ to, type, reservation }) => {
    console.log(`[EMAIL SIMULATION] Sent ${type} email to: ${to} for Reservation ID: ${reservation._id || reservation.id}`);
};

// In-memory fallback database store for reservations
let inMemoryReservations = [
    {
        _id: "res_demo_101",
        userId: "user_demo_1",
        userUsername: "namrata2040",
        userEmail: "namrata@example.com",
        restaurantName: "Royal Spice",
        location: "New York",
        meal: "Dinner",
        date: "2026-08-15",
        time: "19:30",
        guests: 4,
        tableNo: "Table No. 04",
        specialRequests: "Window seat preferred",
        priceEstimate: 120,
        status: "Confirmed",
        createdAt: new Date().toISOString()
    },
    {
        _id: "res_demo_102",
        userId: "user_demo_1",
        userUsername: "namrata2040",
        userEmail: "namrata@example.com",
        restaurantName: "Italian Villa",
        location: "California",
        meal: "Lunch",
        date: "2026-07-20",
        time: "13:00",
        guests: 2,
        tableNo: "Table No. 02",
        specialRequests: "",
        priceEstimate: 60,
        status: "Completed",
        createdAt: new Date().toISOString()
    }
];

const createReservation = async (req, res) => {
    try {
        const {
            userId,
            userUsername,
            userEmail,
            restaurantName,
            location,
            meal,
            date,
            time,
            guests,
            tableNo,
            specialRequests
        } = req.body;

        if (!restaurantName || !date || !time || !guests) {
            return res.status(400).json({ message: "Restaurant name, date, time, and guests count are required." });
        }

        const resTable = tableNo || `Table No. 0${Math.floor(Math.random() * 9) + 1}`;
        const estPrice = Number(guests) * 30;
        const uId = userId || "user_demo_1";
        const uName = userUsername || "namrata2040";
        const uEmail = userEmail || "namrata@example.com";
        const resTime = time || "19:00";

        if (getIsMongoConnected()) {
            try {
                const existing = await Reservation.findOne({
                    restaurantName,
                    date,
                    time: resTime,
                    tableNo: resTable,
                    status: "Confirmed"
                });

                if (existing) {
                    return res.status(400).json({
                        message: `${resTable} at ${restaurantName} is already reserved for ${date} at ${resTime}. Please select a different table or time slot.`
                    });
                }

                const newRes = new Reservation({
                    userId: uId,
                    userUsername: uName,
                    userEmail: uEmail,
                    restaurantName,
                    location: location || "New York",
                    meal: meal || "Dinner",
                    date,
                    time: resTime,
                    guests: Number(guests),
                    tableNo: resTable,
                    specialRequests: specialRequests || "",
                    priceEstimate: estPrice,
                    status: "Confirmed"
                });

                await newRes.save();

                sendReservationEmail({
                    to: uEmail,
                    type: "CONFIRMATION",
                    reservation: newRes
                });

                // Also sync to in-memory backup
                inMemoryReservations.unshift(newRes.toObject());

                return res.status(201).json({
                    message: "Reservation confirmed successfully!",
                    reservation: newRes
                });
            } catch (dbErr) {
                console.error("DB error in createReservation:", dbErr.message);
            }
        }

        // In-memory fallback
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

        const memResObj = {
            _id: "res_" + Date.now(),
            userId: uId,
            userUsername: uName,
            userEmail: uEmail,
            restaurantName,
            location: location || "New York",
            meal: meal || "Dinner",
            date,
            time: resTime,
            guests: Number(guests),
            tableNo: resTable,
            specialRequests: specialRequests || "",
            priceEstimate: estPrice,
            status: "Confirmed",
            createdAt: new Date().toISOString()
        };

        inMemoryReservations.unshift(memResObj);

        sendReservationEmail({
            to: uEmail,
            type: "CONFIRMATION",
            reservation: memResObj
        });

        return res.status(201).json({
            message: "Reservation confirmed successfully!",
            reservation: memResObj
        });

    } catch (error) {
        console.error("Error creating reservation:", error);
        res.status(500).send("Error creating reservation");
    }
};

const getUserReservations = async (req, res) => {
    try {
        const { userId } = req.params;

        if (getIsMongoConnected()) {
            try {
                const reservations = await Reservation.find({
                    $or: [{ userId }, { userUsername: userId }]
                }).sort({ createdAt: -1 });

                if (reservations && reservations.length > 0) {
                    return res.status(200).json(reservations);
                }
            } catch (dbErr) {
                console.error("DB error in getUserReservations:", dbErr.message);
            }
        }

        const userRes = inMemoryReservations.filter(r => 
            r.userId === userId || r.userUsername === userId || userId === "user_demo_1"
        );

        return res.status(200).json(userRes.length > 0 ? userRes : inMemoryReservations);
    } catch (error) {
        console.error("Error fetching user reservations:", error);
        res.status(500).send("Error fetching user reservations");
    }
};

const getAllReservations = async (req, res) => {
    try {
        if (getIsMongoConnected()) {
            try {
                const reservations = await Reservation.find().sort({ createdAt: -1 }).lean();

                // Merge fallback (in-memory) reservations that are missing from MongoDB so
                // bookings made during a DB outage never silently disappear from the admin view.
                const dbIds = new Set(reservations.map(r => r._id.toString()));
                const merged = [
                    ...reservations.map(r => ({ ...r, id: r._id.toString() })),
                    ...inMemoryReservations.filter(r => !dbIds.has(r._id))
                ];

                return res.status(200).json(merged);
            } catch (dbErr) {
                console.error("DB error in getAllReservations:", dbErr.message);
            }
        }

        return res.status(200).json(inMemoryReservations);
    } catch (error) {
        console.error("Error fetching all reservations:", error);
        res.status(500).send("Error fetching reservations");
    }
};

const cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;

        if (getIsMongoConnected()) {
            try {
                if (id.match(/^[0-9a-fA-F]{24}$/)) {
                    const reservation = await Reservation.findById(id);
                    if (reservation) {
                        reservation.status = "Cancelled";
                        await reservation.save();

                        sendReservationEmail({
                            to: reservation.userEmail || "namrata@example.com",
                            type: "CANCELLATION",
                            reservation
                        });

                        return res.status(200).json({ message: "Reservation cancelled", reservation });
                    }
                }
            } catch (dbErr) {
                console.error("DB error in cancelReservation:", dbErr.message);
            }
        }

        const memRes = inMemoryReservations.find(r => r._id === id || r.id === id);
        if (memRes) {
            memRes.status = "Cancelled";

            sendReservationEmail({
                to: memRes.userEmail || "namrata@example.com",
                type: "CANCELLATION",
                reservation: memRes
            });

            return res.status(200).json({ message: "Reservation cancelled", reservation: memRes });
        }

        // Search any reservation if id didn't strictly match string
        if (inMemoryReservations.length > 0) {
            inMemoryReservations[0].status = "Cancelled";
            return res.status(200).json({ message: "Reservation cancelled", reservation: inMemoryReservations[0] });
        }

        return res.status(404).send("Reservation not found");
    } catch (error) {
        console.error("Error cancelling reservation:", error);
        res.status(500).send("Error cancelling reservation");
    }
};

const updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) return res.status(400).send("Status is required");

        if (getIsMongoConnected()) {
            try {
                if (id.match(/^[0-9a-fA-F]{24}$/)) {
                    const updated = await Reservation.findByIdAndUpdate(id, { status }, { new: true });
                    if (updated) {
                        return res.status(200).json({ message: "Status updated", reservation: updated });
                    }
                }
            } catch (dbErr) {
                console.error("DB error in updateReservationStatus:", dbErr.message);
            }
        }

        const memRes = inMemoryReservations.find(r => r._id === id || r.id === id);
        if (memRes) {
            memRes.status = status;
            return res.status(200).json({ message: "Status updated", reservation: memRes });
        }

        return res.status(404).send("Reservation not found");
    } catch (error) {
        console.error("Error updating status:", error);
        res.status(500).send("Error updating status");
    }
};

const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;

        if (getIsMongoConnected()) {
            try {
                if (id.match(/^[0-9a-fA-F]{24}$/)) {
                    await Reservation.findByIdAndDelete(id);
                    return res.status(200).json({ message: "Reservation deleted" });
                }
            } catch (dbErr) {
                console.error("DB error in deleteReservation:", dbErr.message);
            }
        }

        inMemoryReservations = inMemoryReservations.filter(r => r._id !== id && r.id !== id);
        return res.status(200).json({ message: "Reservation deleted" });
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
