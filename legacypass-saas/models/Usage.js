const mongoose = require("mongoose");

const usageSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },

    provider: {
        type: String,
        default: "unknown"
    },

    tokens: {
        type: Number,
        default: 0
    },

    // IMPORTANT:
    // cost is stored in KOBO (NOT NAIRA)
    // Example: 200 = ₦2.00
    cost: {
        type: Number,
        default: 0
    },

    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    }
});

// ================================
// 🚀 PERFORMANCE INDEXING
// ================================
// Fast user + time queries (critical for analytics)
usageSchema.index({ userId: 1, timestamp: -1 });

// ================================
// (OPTIONAL) TTL CLEANUP - ENABLE LATER IF NEEDED
// ================================
// Automatically deletes records after 1 year
// Uncomment only if you DO NOT need long-term logs
/*
usageSchema.index(
    { timestamp: 1 },
    { expireAfterSeconds: 60 * 60 * 24 * 365 }
);
*/

module.exports = mongoose.model("Usage", usageSchema);