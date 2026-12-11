const redis = require("./redisClient");

const WINDOW = 60; // seconds
const LIMIT = 10;

async function isRateLimited(userId) {

    const key = `rate:${userId}`;

    const count = await redis.incr(key);

    if (count === 1) {
        await redis.expire(key, WINDOW);
    }

    return count > LIMIT;
}

module.exports = { isRateLimited };