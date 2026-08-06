const express = require("express");
const router = express.Router();
const { 
    getRestaurants, 
    addRestaurant, 
    updateRestaurant, 
    deleteRestaurant 
} = require("../controllers/restaurantController");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

router.get("/", getRestaurants);
router.post("/", verifyToken, requireAdmin, addRestaurant);
router.put("/:id", verifyToken, requireAdmin, updateRestaurant);
router.delete("/:id", verifyToken, requireAdmin, deleteRestaurant);

module.exports = router;
