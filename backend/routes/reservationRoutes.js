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

router.post("/", verifyToken, createReservation);
router.get("/user/:userId", verifyToken, getUserReservations);
router.get("/all", verifyToken, requireAdmin, getAllReservations);
router.put("/:id/cancel", verifyToken, cancelReservation);
router.put("/:id/status", verifyToken, requireAdmin, updateReservationStatus);
router.delete("/:id", verifyToken, requireAdmin, deleteReservation);

module.exports = router;
