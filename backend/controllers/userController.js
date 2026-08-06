const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/authMiddleware");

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

// Signup
const signup = async (req, res) => {
    try {
        const { username, name, email, phone, password, role } = req.body;

        if (!username || !name || !email || !phone || !password) {
            return res.status(400).send("Please fill all required fields");
        }

        const userRole = role === "admin" ? "admin" : "user";
        const hashedPassword = await bcrypt.hash(password, 10);

        try {
            // MongoDB attempt
            const existingEmail = await User.findOne({ email: email.toLowerCase() });
            if (existingEmail) {
                return res.status(400).send("Email already registered");
            }

            const existingUsername = await User.findOne({ username: username.toLowerCase() });
            if (existingUsername) {
                return res.status(400).send("Username already taken");
            }

            const newUser = new User({
                username: username.toLowerCase(),
                name,
                email: email.toLowerCase(),
                phone,
                password: hashedPassword,
                role: userRole,
                favorites: []
            });

            await newUser.save();

            const token = generateToken(newUser._id.toString(), newUser.username, newUser.role);

            const userPayload = {
                id: newUser._id.toString(),
                username: newUser.username,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                favorites: newUser.favorites || []
            };

            return res.status(201).json({
                message: "Signup successful",
                token,
                user: userPayload
            });
        } catch (dbErr) {
            console.log("Using in-memory store for signup");
            const existingEmail = inMemoryUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (existingEmail) {
                return res.status(400).send("Email already registered");
            }

            const existingUsername = inMemoryUsers.find(u => u.username.toLowerCase() === username.toLowerCase());
            if (existingUsername) {
                return res.status(400).send("Username already taken");
            }

            const newUserObj = {
                _id: "user_" + Date.now(),
                username: username.toLowerCase(),
                name,
                email: email.toLowerCase(),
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
        }
    } catch (error) {
        console.error("Error in signup:", error);
        res.status(500).send("Error while signing up");
    }
};

// Login (supports login by Username or Email)
const login = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const identity = (username || email || "").toLowerCase().trim();

        if (!identity || !password) {
            return res.status(400).send("Please provide username/email and password");
        }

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
            // Fallback
        }

        // In-memory check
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

        let passwordHash = null;
        if (password) {
            passwordHash = await bcrypt.hash(password, 10);
        }

        try {
            const user = await User.findById(userId);
            if (user) {
                if (name) user.name = name;
                if (phone) user.phone = phone;
                if (passwordHash) user.password = passwordHash;
                if (favorites) user.favorites = favorites;
                if (role) user.role = role;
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
            // Fallback
        }

        const userMem = inMemoryUsers.find(u => u._id === userId);
        if (userMem) {
            if (name) userMem.name = name;
            if (phone) userMem.phone = phone;
            if (passwordHash) userMem.passwordHash = passwordHash;
            if (favorites) userMem.favorites = favorites;
            if (role) userMem.role = role;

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
        try {
            const users = await User.find().select("-password");
            if (users && users.length > 0) {
                return res.status(200).json(users);
            }
        } catch (dbErr) {
            // Fallback
        }

        const safeUsers = inMemoryUsers.map(({ passwordHash, ...u }) => ({
            id: u._id,
            _id: u._id,
            username: u.username,
            name: u.name,
            email: u.email,
            phone: u.phone,
            role: u.role || "user",
            createdAt: u.createdAt || new Date().toISOString()
        }));

        return res.status(200).json(safeUsers);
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

        try {
            const user = await User.findById(userId);
            if (user) {
                user.role = role;
                await user.save();
                return res.status(200).json({ message: "User role updated", user });
            }
        } catch (dbErr) {
            // Fallback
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