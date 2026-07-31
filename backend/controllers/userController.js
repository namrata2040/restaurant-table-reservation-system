const User = require("../models/User");

// Signup
const signup = async (req, res) => {
    try {

        const { name, email, phone, password } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).send("Email already registered");
        }

        // Create new user
        const newUser = new User({
            name,
            email,
            phone,
            password
        });

        await newUser.save();

        res.status(201).send("Signup successful");

    } catch (error) {

        console.log(error);
        res.status(500).send("Error while signing up");

    }
};


// Login
const login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email, password });

        if (!user) {
            return res.status(401).send("Invalid email or password");
        }

        res.status(200).send("Login successful");

    } catch (error) {

        console.log(error);
        res.status(500).send("Server Error");

    }

};

module.exports = {
    signup,
    login
};