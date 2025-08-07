const mongoose = require("mongoose");

const wirecodeSchema = new mongoose.Schema({
    uid: {
        type: String,
        required: true,
    },
    imageURL: {
        type: String,
    },
    model: {
        type: String,
    },
    description: {
        type: String,
    },
    code: {
        type: mongoose.Schema.Types.Mixed,
    },
    createdBy: {
        type: String,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model("Wirecode", wirecodeSchema);
