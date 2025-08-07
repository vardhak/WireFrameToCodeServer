// routes/imageRoutes.js
const express = require("express");
const router = express.Router();
const cloudinary = require("../config/cloudinaryConfig");
const upload = require("../middlewares/cloudUploads");
const Wirecode = require("../schema/wirecode")
const User = require("../schema/users");
const fs = require("fs");

router.post("/upload-image", upload.single("imageFile"), async (req, res) => {
    try {
        const user = await User.findOne({email: req.body.createdBy});
        if (!user) {
            return res.status(404).json({message: 'User not found'});
        }
        const credits = user.credits;

        if (credits == 0) {
            return res.status(404).json({message: 'No Credits To Proceed'});
        }
        // Upload image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "wirecode_uploads",
        });

        // Remove local file
        fs.unlinkSync(req.file.path);

        // Parse code field if sent as JSON string
        let parsedCode = {};
        try {
            parsedCode = JSON.parse(req.body.code || "{}");
        } catch (err) {
            return res.status(400).json({success: false, message: "Invalid JSON in 'code'"});
        }

        // Create Wirecode document
        const newWirecode = new Wirecode({
            uid: req.body.uid,
            imageURL: result.secure_url,
            model: req.body.model,
            description: req.body.description,
            code: parsedCode,
            createdBy: req.body.createdBy || "demo",
        });

        // Save to MongoDB
        const saved = await newWirecode.save();

        // update credits
        await User.updateOne(
            {email: req.body.createdBy},
            {$inc: {credits: -1}}
        );

        res.status(201).json({
            success: true,
            message: "Uploaded and saved successfully",
            data: saved,
        });


    } catch (err) {
        console.error("Upload Error:", err);
        res.status(500).json({success: false, message: "Upload or save failed"});
    }
});


module.exports = router;
