const express = require("express");
const router = express.Router();
const { 
    createReservation, 
    getUserReservations, 
    getAllReservations, 
    cancelReservation, 
    updateReservationStatus, 
    deleteReservation 
} = require("../controllers/reservationController");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

router.post("/", createReservation);
router.get("/user/:userId", getUserReservations);
router.get("/all", verifyToken, requireAdmin, getAllReservations);
router.put("/:id/cancel", cancelReservation);
router.put("/:id/status", verifyToken, requireAdmin, updateReservationStatus);
router.delete("/:id", verifyToken, requireAdmin, deleteReservation);

module.exports = router;
