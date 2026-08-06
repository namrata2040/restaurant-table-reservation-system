const express = require("express");
const router = express.Router();
const { signup, login, updateProfile, getAllUsers, updateUserRole } = require("../controllers/userController");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

router.post("/signup", signup);
router.post("/login", login);
router.get("/", verifyToken, requireAdmin, getAllUsers);
router.put("/:userId", verifyToken, updateProfile);
router.put("/:userId/role", verifyToken, requireAdmin, updateUserRole);

module.exports = router;