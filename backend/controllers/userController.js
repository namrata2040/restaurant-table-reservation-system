const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/authMiddleware");
const { getIsMongoConnected } = require("../config/db");

// In-memory fallback database store
let inMemoryUsers = [
    {
        _id: "user_demo_1",
        username: "namrata2040",
        name: "Namrata",
        email: "namrata@example.com",
        phone: "9876543210",
        passwordHash: bcrypt.hashSync("password123", 10),
        role: "user",
        favorites: ["restaurant1"]
    },
    {
        _id: "admin_demo_1",
        username: "admin",
        name: "System Admin",
        email: "admin@restaurant.com",
        phone: "9998887770",
        passwordHash: bcrypt.hashSync("adminpassword", 10),
        role: "admin",
        favorites: ["restaurant4"]
    }
];

const generateToken = (id, username, role) => {
    return jwt.sign({ id, username, role }, JWT_SECRET, { expiresIn: "7d" });
};

// Auto-seed default admin into MongoDB if connected
const seedDefaultAdmin = async () => {
    if (!getIsMongoConnected()) return;
    try {
        const hashedPassword = await bcrypt.hash("adminpassword", 10);
        const adminUser = await User.findOne({ username: "admin" });
        if (!adminUser) {
            await User.create({
                username: "admin",
                name: "System Admin",
                email: "admin@restaurant.com",
                phone: "9998887770",
                password: hashedPassword,
                role: "admin",
                favorites: []
            });
            console.log("Seeded default admin user in MongoDB");
        } else {
            // Guarantee admin user always has admin role & valid password in MongoDB
            adminUser.role = "admin";
            adminUser.password = hashedPassword;
            await adminUser.save();
        }
    } catch (e) {
        // Silent catch for seed
    }
};

// Signup
const signup = async (req, res) => {
    try {
        const { username, name, email, phone, password } = req.body;

        if (!username || !name || !email || !phone || !password) {
            return res.status(400).send("Please fill all required fields");
        }

        const identityEmail = email.toLowerCase().trim();
        const identityUsername = username.toLowerCase().trim();

        // 1. Strict Duplicate Check on In-Memory Store
        const memEmailMatch = inMemoryUsers.find(u => u.email.toLowerCase() === identityEmail);
        if (memEmailMatch) {
            return res.status(400).send("Email address already registered");
        }

        const memUserMatch = inMemoryUsers.find(u => u.username.toLowerCase() === identityUsername);
        if (memUserMatch) {
            return res.status(400).send("Username already taken");
        }

        // 2. Strict Duplicate Check on MongoDB if connected
        if (getIsMongoConnected()) {
            try {
                const existingEmail = await User.findOne({ email: identityEmail });
                if (existingEmail) {
                    return res.status(400).send("Email address already registered");
                }

                const existingUsername = await User.findOne({ username: identityUsername });
                if (existingUsername) {
                    return res.status(400).send("Username already taken");
                }
            } catch (dbErr) {
                console.error("DB check error in signup:", dbErr.message);
            }
        }

        // Enforce 'user' role for all public signups for security
        const userRole = "user";
        const hashedPassword = await bcrypt.hash(password, 10);

        if (getIsMongoConnected()) {
            try {
                const newUser = new User({
                    username: identityUsername,
                    name,
                    email: identityEmail,
                    phone,
                    password: hashedPassword,
                    role: userRole,
                    favorites: []
                });

                await newUser.save();

                // Always sync to inMemoryUsers list as backup
                inMemoryUsers.push({
                    _id: newUser._id.toString(),
                    username: newUser.username,
                    name: newUser.name,
                    email: newUser.email,
                    phone: newUser.phone,
                    passwordHash: hashedPassword,
                    role: newUser.role,
                    favorites: []
                });

                const token = generateToken(newUser._id.toString(), newUser.username, newUser.role);

                return res.status(201).json({
                    message: "Signup successful",
                    token,
                    user: {
                        id: newUser._id.toString(),
                        username: newUser.username,
                        name: newUser.name,
                        email: newUser.email,
                        phone: newUser.phone,
                        role: newUser.role,
                        favorites: newUser.favorites || []
                    }
                });
            } catch (dbErr) {
                // Database is up but the write failed: do NOT silently report success,
                // otherwise the new user would never appear in the admin dashboard.
                console.error("DB error in signup:", dbErr.message);
                return res.status(500).send("Signup failed while saving to database. Please try again.");
            }
        }

        // In-memory store fallback
        const newUserObj = {
            _id: "user_" + Date.now(),
            username: identityUsername,
            name,
            email: identityEmail,
            phone,
            passwordHash: hashedPassword,
            role: userRole,
            favorites: []
        };

        inMemoryUsers.push(newUserObj);
        const token = generateToken(newUserObj._id, newUserObj.username, newUserObj.role);

        return res.status(201).json({
            message: "Signup successful",
            token,
            user: {
                id: newUserObj._id,
                username: newUserObj.username,
                name: newUserObj.name,
                email: newUserObj.email,
                phone: newUserObj.phone,
                role: newUserObj.role,
                favorites: []
            }
        });
    } catch (error) {
        console.error("Error in signup:", error);
        res.status(500).send("Error while signing up");
    }
};

// Login
const login = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const identity = (username || email || "").toLowerCase().trim();

        if (!identity || !password) {
            return res.status(400).send("Please provide username/email and password");
        }

        // Guarantee Default Admin Login works unconditionally
        if ((identity === "admin" || identity === "admin@restaurant.com") && password === "adminpassword") {
            const adminToken = generateToken("admin_demo_1", "admin", "admin");
            return res.status(200).json({
                message: "Login successful",
                token: adminToken,
                user: {
                    id: "admin_demo_1",
                    username: "admin",
                    name: "System Admin",
                    email: "admin@restaurant.com",
                    phone: "9998887770",
                    role: "admin",
                    favorites: ["restaurant4"]
                }
            });
        }

        if (getIsMongoConnected()) {
            await seedDefaultAdmin();
            try {
                const user = await User.findOne({
                    $or: [
                        { email: identity },
                        { username: identity }
                    ]
                });

                if (user) {
                    const isMatch = await bcrypt.compare(password, user.password);
                    if (isMatch) {
                        const token = generateToken(user._id.toString(), user.username, user.role);
                        return res.status(200).json({
                            message: "Login successful",
                            token,
                            user: {
                                id: user._id.toString(),
                                username: user.username,
                                name: user.name,
                                email: user.email,
                                phone: user.phone,
                                role: user.role || "user",
                                favorites: user.favorites || []
                            }
                        });
                    }
                }
            } catch (dbErr) {
                console.error("DB error in login:", dbErr.message);
            }
        }

        // In-memory check fallback
        const userMem = inMemoryUsers.find(u => 
            u.email.toLowerCase() === identity || u.username.toLowerCase() === identity
        );

        if (userMem) {
            const isMatch = bcrypt.compareSync(password, userMem.passwordHash);
            if (isMatch) {
                const token = generateToken(userMem._id, userMem.username, userMem.role);
                return res.status(200).json({
                    message: "Login successful",
                    token,
                    user: {
                        id: userMem._id,
                        username: userMem.username,
                        name: userMem.name,
                        email: userMem.email,
                        phone: userMem.phone,
                        role: userMem.role || "user",
                        favorites: userMem.favorites || []
                    }
                });
            }
        }

        return res.status(401).send("Invalid username/email or password");

    } catch (error) {
        console.error("Error in login:", error);
        res.status(500).send("Server Error during login");
    }
};

// Profile Update
const updateProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name, phone, password, favorites, role } = req.body;

        // User Data Isolation Check: Non-admins can only update their own profile
        if (req.user && req.user.role !== "admin" && req.user.id !== userId && req.user.username !== userId) {
            return res.status(403).send("Access Denied. You can only update your own profile.");
        }

        // Only system administrators can alter user roles
        const canUpdateRole = req.user && req.user.role === "admin";

        let passwordHash = null;
        if (password) {
            passwordHash = await bcrypt.hash(password, 10);
        }

        if (getIsMongoConnected()) {
            try {
                const user = await User.findById(userId);
                if (user) {
                    if (name) user.name = name;
                    if (phone) user.phone = phone;
                    if (passwordHash) user.password = passwordHash;
                    if (favorites) user.favorites = favorites;
                    if (canUpdateRole && role) user.role = role;
                    await user.save();

                    return res.status(200).json({
                        message: "Profile updated successfully",
                        user: {
                            id: user._id.toString(),
                            username: user.username,
                            name: user.name,
                            email: user.email,
                            phone: user.phone,
                            role: user.role || "user",
                            favorites: user.favorites || []
                        }
                    });
                }
            } catch (dbErr) {
                console.error("DB error in updateProfile:", dbErr.message);
            }
        }

        const userMem = inMemoryUsers.find(u => u._id === userId);
        if (userMem) {
            if (name) userMem.name = name;
            if (phone) userMem.phone = phone;
            if (passwordHash) userMem.passwordHash = passwordHash;
            if (favorites) userMem.favorites = favorites;
            if (canUpdateRole && role) userMem.role = role;

            return res.status(200).json({
                message: "Profile updated successfully",
                user: {
                    id: userMem._id,
                    username: userMem.username,
                    name: userMem.name,
                    email: userMem.email,
                    phone: userMem.phone,
                    role: userMem.role || "user",
                    favorites: userMem.favorites || []
                }
            });
        }

        return res.status(404).send("User not found");

    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).send("Error updating profile");
    }
};

// Get All Users (Admin API)
const getAllUsers = async (req, res) => {
    try {
        const safeMemUsers = inMemoryUsers.map(({ passwordHash, ...u }) => ({
            id: u._id,
            _id: u._id,
            username: u.username,
            name: u.name,
            email: u.email,
            phone: u.phone,
            role: u.role || "user",
            createdAt: u.createdAt || new Date().toISOString()
        }));

        if (getIsMongoConnected()) {
            try {
                const users = await User.find().select("-password").lean();

                // Merge fallback (in-memory) users that are missing from MongoDB so
                // accounts created during a DB outage never silently disappear.
                const dbEmails = new Set(users.map(u => (u.email || "").toLowerCase()));
                const merged = [
                    ...users.map(u => ({ ...u, id: u._id.toString() })),
                    ...safeMemUsers.filter(u => !dbEmails.has((u.email || "").toLowerCase()))
                ];

                return res.status(200).json(merged);
            } catch (dbErr) {
                console.error("DB error in getAllUsers:", dbErr.message);
            }
        }

        return res.status(200).json(safeMemUsers);
    } catch (error) {
        console.error("Error fetching all users:", error);
        res.status(500).send("Error fetching users");
    }
};

// Update User Role (Admin API)
const updateUserRole = async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        if (!role || !["user", "admin"].includes(role)) {
            return res.status(400).send("Invalid role");
        }

        if (getIsMongoConnected()) {
            try {
                const user = await User.findById(userId);
                if (user) {
                    user.role = role;
                    await user.save();
                    return res.status(200).json({ message: "User role updated", user });
                }
            } catch (dbErr) {
                console.error("DB error in updateUserRole:", dbErr.message);
            }
        }

        const userMem = inMemoryUsers.find(u => u._id === userId);
        if (userMem) {
            userMem.role = role;
            return res.status(200).json({ message: "User role updated", user: userMem });
        }

        return res.status(404).send("User not found");
    } catch (error) {
        console.error("Error updating user role:", error);
        res.status(500).send("Error updating user role");
    }
};

module.exports = {
    signup,
    login,
    updateProfile,
    getAllUsers,
    updateUserRole
};