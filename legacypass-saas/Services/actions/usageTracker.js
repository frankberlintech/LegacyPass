const redis = require("./redisClient");

async function trackUsage(userId, type = "ai") {

    const key = `usage:${userId}:${type}`;

    await redis.incr(key);
}

async function getUsage(userId, type = "ai") {

    const key = `usage:${userId}:${type}`;
    const value = await redis.get(key);

    return parseInt(value || "0");
}

module.exports = { trackUsage, getUsage };