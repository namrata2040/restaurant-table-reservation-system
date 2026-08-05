const express = require("express");
const router = express.Router();
const { signup, login, updateProfile } = require("../controllers/userController");

router.post("/signup", signup);
router.post("/login", login);
router.put("/:userId", updateProfile);

module.exports = router;