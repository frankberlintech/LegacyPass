const users = new Map();

// config
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 8; // per minute

function isRateLimited(userId) {
    const now = Date.now();

    if (!users.has(userId)) {
        users.set(userId, {
            count: 1,
            startTime: now
        });
        return false;
    }

    const userData = users.get(userId);

    // reset window
    if (now - userData.startTime > WINDOW_MS) {
        users.set(userId, {
            count: 1,
            startTime: now
        });
        return false;
    }

    userData.count += 1;

    if (userData.count > MAX_REQUESTS) {
        return true;
    }

    return false;
}

module.exports = { isRateLimited };