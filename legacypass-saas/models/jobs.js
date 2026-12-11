const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true
    }, // e.g. "SEND_LETTER"

    payload: {
        type: Object,
        default: {}
    },

    status: {
        type: String,
        enum: ["pending", "processing", "completed", "failed"],
        default: "pending"
    },

    retryCount: {
        type: Number,
        default: 0
    },

    lastError: String,

    runAt: {
        type: Date,
        default: Date.now
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Job", JobSchema);