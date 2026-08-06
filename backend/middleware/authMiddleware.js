const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "restaurant_super_secret_jwt_key_2026";

const verifyToken = (req, res, next) => {
    try {
        const rawHeader = req.headers["authorization"] || req.headers["x-auth-token"] || "";
        const authHeader = typeof rawHeader === "string" ? rawHeader.trim() : "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : authHeader;

        if (!token || token === "null" || token === "undefined") {
            return res.status(401).json({ message: "Access Denied. No authentication token provided." });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired authentication token." });
    }
};

const requireAdmin = (req, res, next) => {
    try {
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({ message: "Access Denied. Administrator privileges required." });
        }
        next();
    } catch (err) {
        return res.status(403).json({ message: "Access Denied. Administrator privileges required." });
    }
};

module.exports = {
    verifyToken,
    requireAdmin,
    JWT_SECRET
};
