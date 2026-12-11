const Usage = require("../models/Usage");

/**
 * ================================
 * FORCE KOBO STANDARD (CRITICAL)
 * ================================
 */
function toKobo(amount) {
    return Math.floor(amount * 100);
}

/**
 * ================================
 * TRACK USAGE (SAFE WRITE)
 * ================================
 */
async function trackUsage(userId, { provider, tokens = 0, cost = 0 }) {

    const safeCost = toKobo(cost);

    await Usage.create({
        userId,
        provider,
        tokens,
        cost: safeCost,
        timestamp: new Date()
    });
}

/**
 * ================================
 * GET USAGE (ALL / DAY / MONTH)
 * ================================
 */
async function getUsage(userId, range = "ALL") {

    const now = new Date();
    let match = { userId };

    // ================================
    // TIME FILTERS (SaaS READY)
    // ================================
    if (range === "MONTH") {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        match.timestamp = { $gte: startOfMonth };
    }

    if (range === "DAY") {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        match.timestamp = { $gte: startOfDay };
    }

    // ================================
    // AGGREGATION (SCALABLE)
    // ================================
    const result = await Usage.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$userId",
                totalRequests: { $sum: 1 },
                totalTokens: { $sum: "$tokens" },
                totalCost: { $sum: "$cost" }
            }
        }
    ]);

    return result[0] || {
        totalRequests: 0,
        totalTokens: 0,
        totalCost: 0
    };
}

module.exports = {
    trackUsage,
    getUsage,
    toKobo
};