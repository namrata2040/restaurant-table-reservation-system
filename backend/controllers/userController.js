const User = require("../models/User");

// In-memory fallback database store
let inMemoryUsers = [
    {
        _id: "user_demo_1",
        username: "namrata2040",
        name: "Namrata",
        email: "namrata@example.com",
        phone: "9876543210",
        password: "password123",
        favorites: ["restaurant1"]
    }
];

// Signup
const signup = async (req, res) => {
    try {
        const { username, name, email, phone, password } = req.body;

        if (!username || !name || !email || !phone || !password) {
            return res.status(400).send("Please fill all required fields");
        }

        try {
            // MongoDB attempt
            const existingEmail = await User.findOne({ email });
            if (existingEmail) {
                return res.status(400).send("Email already registered");
            }

            const existingUsername = await User.findOne({ username });
            if (existingUsername) {
                return res.status(400).send("Username already taken");
            }

            const newUser = new User({
                username,
                name,
                email,
                phone,
                password,
                favorites: []
            });

            await newUser.save();

            const userPayload = {
                id: newUser._id.toString(),
                username: newUser.username,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                favorites: newUser.favorites || []
            };

            return res.status(201).json({
                message: "Signup successful",
                user: userPayload
            });
        } catch (dbErr) {
            // Fallback to in-memory store if DB is offline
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
                username,
                name,
                email,
                phone,
                password,
                favorites: []
            };

            inMemoryUsers.push(newUserObj);

            return res.status(201).json({
                message: "Signup successful",
                user: {
                    id: newUserObj._id,
                    username: newUserObj.username,
                    name: newUserObj.name,
                    email: newUserObj.email,
                    phone: newUserObj.phone,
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
        const identity = username || email;

        if (!identity || !password) {
            return res.status(400).send("Please provide username/email and password");
        }

        try {
            const user = await User.findOne({
                $or: [
                    { email: identity.toLowerCase() },
                    { username: identity.toLowerCase() }
                ],
                password
            });

            if (user) {
                return res.status(200).json({
                    message: "Login successful",
                    user: {
                        id: user._id.toString(),
                        username: user.username,
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        favorites: user.favorites || []
                    }
                });
            }
        } catch (dbErr) {
            // Fallback
        }

        // In-memory check
        const userMem = inMemoryUsers.find(u => 
            (u.email.toLowerCase() === identity.toLowerCase() || u.username.toLowerCase() === identity.toLowerCase()) && 
            u.password === password
        );

        if (userMem) {
            return res.status(200).json({
                message: "Login successful",
                user: {
                    id: userMem._id,
                    username: userMem.username,
                    name: userMem.name,
                    email: userMem.email,
                    phone: userMem.phone,
                    favorites: userMem.favorites || []
                }
            });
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
        const { name, phone, password } = req.body;

        try {
            const user = await User.findById(userId);
            if (user) {
                if (name) user.name = name;
                if (phone) user.phone = phone;
                if (password) user.password = password;
                await user.save();

                return res.status(200).json({
                    message: "Profile updated successfully",
                    user: {
                        id: user._id.toString(),
                        username: user.username,
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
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
            if (password) userMem.password = password;

            return res.status(200).json({
                message: "Profile updated successfully",
                user: {
                    id: userMem._id,
                    username: userMem.username,
                    name: userMem.name,
                    email: userMem.email,
                    phone: userMem.phone,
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

module.exports = {
    signup,
    login,
    updateProfile
};