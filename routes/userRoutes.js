const express = require("express");
const UserModel = require("../schema/users");

const router = express.Router();

// GET user credits by email
router.get("/credits/:email", async (req, res) => {
    try {
        const { email } = req.params;
        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ credits: user.credits });
    } catch (err) {
        console.error("Error fetching credits:", err);
        return res.status(500).json({ message: "Server error" });
    }
});


// POST /api/users - Register or Save a User
router.post("/register", async (req, res) => {
    try {
        const { name, email,credits} = req.body;

        // Basic validation
        if (!name || !email ) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Optional: check if user already exists
        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(200).json({
                message: "User already exists",
                user: existingUser
            });
        }

        // Create and save user
        const newUser = new UserModel({ name, email, credits }); // hash password in real apps
        await newUser.save();

        res.status(201).json({ message: "User created", user: newUser });
    } catch (err) {
        console.error("Error saving user:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;