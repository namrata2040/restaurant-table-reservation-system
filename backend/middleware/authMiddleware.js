const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "restaurant_super_secret_jwt_key_2026";

const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"] || req.headers["x-auth-token"];
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

    if (!token) {
        return res.status(401).json({ message: "Access Denied. No authentication token provided." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired authentication token." });
    }
};

const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Access Denied. Administrator privileges required." });
    }
    next();
};

module.exports = {
    verifyToken,
    requireAdmin,
    JWT_SECRET
};
