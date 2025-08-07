const express = require("express");
const router = express.Router();
const Wirecode = require("../schema/wirecode");
const http = require("node:http");

// GET /api/wirecode/:uid
router.get("/:uid", async (req, res) => {
    const { uid } = req.params;

    try {
        const data = await Wirecode.findOne({ uid });

        if (!data) {
            return res.status(404).json({ success: false, message: "Wirecode not found" });
        }

        res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("Fetch error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

router.get("/userProjects/:email", async (req, res) => {
    try {
        const projects = await Wirecode.find({ createdBy: req.params.email }).select("-code");
        res.status(200).json(projects);
    } catch (error) {
        console.error("Error fetching user projects:", error);
        res.status(400).json({ error: "Failed to fetch user projects" });
    }
});



router.put("/updateCode", async (req, res) => {
    const { uid, code } = req.body;

    if (!uid || !code) {
        return res.status(400).json({ error: "uid and code required" });
    }

    // Update logic
    const result = await Wirecode.updateOne(
        { uid },
        { $set: { code } }
    );

    res.json({ success: true, updated: result.modifiedCount });
});


module.exports = router;
