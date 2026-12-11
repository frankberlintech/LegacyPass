const redis = require("./redisClient");

// optional: whitelist mode toggle
const WHITELIST_MODE = false;

async function isBlocked(userId) {
    const blocked = await redis.sismember("blacklist", userId);
    return blocked === 1;
}

async function isAllowed(userId) {

    if (WHITELIST_MODE) {
        const allowed = await redis.sismember("whitelist", userId);
        return allowed === 1;
    }

    return true;
}

module.exports = { isBlocked, isAllowed };