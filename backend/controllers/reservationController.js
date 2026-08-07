const Reservation = require("../models/Reservation");
const { getIsMongoConnected } = require("../config/db");
const { sendReservationEmail } = require("../services/emailService");

// In-memory fallback database store for reservations
let inMemoryReservations = [];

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
        // Force reservation identity to authenticated JWT user if available for strict isolation
        const uId = (req.user ? req.user.id : null) || userId || `guest_${Date.now()}`;
        const uName = (req.user ? req.user.username : null) || userUsername || "Guest";
        const uEmail = (req.user ? req.user.email : null) || userEmail || "";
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
            toEmail: uEmail,
            userName: uName,
            restaurantName,
            date,
            time: resTime,
            guests: Number(guests),
            tableNo: resTable,
            reservationId: memResObj._id,
            type: "CONFIRMATION"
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

        // User Data Isolation Check: Non-admins can only view their own reservations
        if (req.user && req.user.role !== "admin" && req.user.id !== userId && req.user.username !== userId) {
            return res.status(403).json({ message: "Access Denied. You can only view your own reservations." });
        }

        if (getIsMongoConnected()) {
            try {
                const reservations = await Reservation.find({
                    $or: [{ userId }, { userUsername: userId }]
                }).sort({ createdAt: -1 });

                return res.status(200).json(reservations || []);
            } catch (dbErr) {
                console.error("DB error in getUserReservations:", dbErr.message);
            }
        }

        const userRes = inMemoryReservations.filter(r => 
            r.userId === userId || r.userUsername === userId
        );

        return res.status(200).json(userRes);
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
                let reservation = null;
                if (id.match(/^[0-9a-fA-F]{24}$/)) {
                    reservation = await Reservation.findById(id);
                } else {
                    reservation = await Reservation.findOne({ _id: id });
                }

                if (reservation) {
                    // User Data Isolation Check: Diners can only cancel their own reservations
                    if (req.user && req.user.role !== "admin" && req.user.id !== reservation.userId && req.user.username !== reservation.userUsername) {
                        return res.status(403).json({ message: "Access Denied. You can only cancel your own reservations." });
                    }

                    reservation.status = "Cancelled";
                    await reservation.save();

                    sendReservationEmail({
                        toEmail: reservation.userEmail || "",
                        userName: reservation.userUsername || "Valued Guest",
                        restaurantName: reservation.restaurantName,
                        date: reservation.date,
                        time: reservation.time,
                        guests: reservation.guests,
                        tableNo: reservation.tableNo,
                        reservationId: reservation._id.toString(),
                        type: "CANCELLATION"
                    });

                    // Synchronize in-memory backup
                    const memIdx = inMemoryReservations.findIndex(r => r._id === id || r.id === id);
                    if (memIdx !== -1) {
                        inMemoryReservations[memIdx].status = "Cancelled";
                    }

                    return res.status(200).json({ message: "Reservation cancelled", reservation });
                }
            } catch (dbErr) {
                console.error("DB error in cancelReservation:", dbErr.message);
            }
        }

        const memRes = inMemoryReservations.find(r => r._id === id || r.id === id);
        if (memRes) {
            // User Data Isolation Check: Diners can only cancel their own reservations
            if (req.user && req.user.role !== "admin" && req.user.id !== memRes.userId && req.user.username !== memRes.userUsername) {
                return res.status(403).json({ message: "Access Denied. You can only cancel your own reservations." });
            }

            memRes.status = "Cancelled";

            sendReservationEmail({
                toEmail: memRes.userEmail || "",
                userName: memRes.userUsername || "Valued Guest",
                restaurantName: memRes.restaurantName,
                date: memRes.date,
                time: memRes.time,
                guests: memRes.guests,
                tableNo: memRes.tableNo,
                reservationId: (memRes._id || memRes.id).toString(),
                type: "CANCELLATION"
            });

            return res.status(200).json({ message: "Reservation cancelled", reservation: memRes });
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
                let updated = null;
                if (id.match(/^[0-9a-fA-F]{24}$/)) {
                    updated = await Reservation.findByIdAndUpdate(id, { status }, { new: true });
                } else {
                    updated = await Reservation.findOneAndUpdate({ _id: id }, { status }, { new: true });
                }

                if (updated) {
                    const memIdx = inMemoryReservations.findIndex(r => r._id === id || r.id === id);
                    if (memIdx !== -1) {
                        inMemoryReservations[memIdx].status = status;
                    }
                    return res.status(200).json({ message: "Status updated", reservation: updated });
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
                } else {
                    await Reservation.deleteOne({ _id: id });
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
