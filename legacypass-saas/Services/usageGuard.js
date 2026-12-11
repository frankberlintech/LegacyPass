const usageService = require("./usageService");

/**
 * ================================
 * COST SYSTEM (KOBO / CENT BASED)
 * ================================
 * All values are stored in integers to avoid floating point errors
 */

const LIMITS = {
    FREE: {
        maxRequests: 10,
        maxCost: 2 // kobo/cents equivalent
    },
    PAID: {
        maxRequests: 1000,
        maxCost: 500 // kobo/cents equivalent
    }
};

/**
 * ================================
 * AI USAGE CHECK (ENFORCEMENT LAYER)
 * ================================
 * Controls whether user can access AI services
 */
function canUseAI(userId, plan = "FREE") {

    const usage = usageService.getUsage(userId);
    const limits = LIMITS[plan] || LIMITS.FREE;

    // ================================
    // COLD START (NEW USERS)
    // ================================
    if (!usage) {
        return {
            allowed: true,
            remainingRequests: limits.maxRequests,
            remainingCost: limits.maxCost
        };
    }

    const totalRequests = usage.totalRequests || 0;
    const totalCost = usage.totalCost || 0;

    // ================================
    // REQUEST LIMIT CHECK
    // ================================
    if (totalRequests >= limits.maxRequests) {
        return {
            allowed: false,
            reason: "REQUEST_LIMIT_REACHED",
            limit: limits.maxRequests,
            current: totalRequests,
            remainingRequests: 0
        };
    }

    // ================================
    // COST LIMIT CHECK
    // ================================
    if (totalCost >= limits.maxCost) {
        return {
            allowed: false,
            reason: "COST_LIMIT_REACHED",
            limit: limits.maxCost,
            current: totalCost,
            remainingCost: 0
        };
    }

    // ================================
    // ALLOWED RESPONSE
    // ================================
    return {
        allowed: true,
        remainingRequests: limits.maxRequests - totalRequests,
        remainingCost: limits.maxCost - totalCost
    };
}

module.exports = {
    canUseAI
};