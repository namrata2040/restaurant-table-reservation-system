const express = require("express");
const router = express.Router();
const { createReservation, getUserReservations, cancelReservation } = require("../controllers/reservationController");

router.post("/", createReservation);
router.get("/user/:userId", getUserReservations);
router.put("/:id/cancel", cancelReservation);

module.exports = router;
