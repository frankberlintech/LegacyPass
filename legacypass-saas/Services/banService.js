const BannedUser = require('../models/BannedUser');

const AUTO_BAN_THRESHOLD = 3;
const STRIKE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

// In-memory strike tracker — fast lookup before hitting DB
const strikeMap = new Map();

/**
 * Check if a user is banned.
 */
async function isBanned(phoneNumber) {
    const banned = await BannedUser.findOne({ phoneNumber }).lean();
    return !!banned;
}

/**
 * Manually ban a user.
 */
async function banUser(phoneNumber, reason = 'Manual ban by admin', bannedBy = 'admin') {
    await BannedUser.findOneAndUpdate(
        { phoneNumber },
        { phoneNumber, reason, bannedBy, bannedAt: new Date() },
        { upsert: true, new: true }
    );
    console.log(`🚫 BANNED: ${phoneNumber} — ${reason}`);
}

/**
 * Unban a user.
 */
async function unbanUser(phoneNumber) {
    await BannedUser.deleteOne({ phoneNumber });
    strikeMap.delete(phoneNumber);
    console.log(`✅ UNBANNED: ${phoneNumber}`);
}

/**
 * Record a suspicious strike.
 * Auto-bans after AUTO_BAN_THRESHOLD strikes within STRIKE_WINDOW_MS.
 */
async function recordStrike(phoneNumber, pattern, input) {
    const now = Date.now();

    if (!strikeMap.has(phoneNumber)) {
        strikeMap.set(phoneNumber, { count: 0, firstStrike: now });
    }

    const data = strikeMap.get(phoneNumber);

    // Reset window if expired
    if (now - data.firstStrike > STRIKE_WINDOW_MS) {
        data.count = 0;
        data.firstStrike = now;
    }

    data.count++;

    // Log to DB
    await BannedUser.findOneAndUpdate(
        { phoneNumber },
        {
            $inc: { strikeCount: 1 },
            $push: {
                threatLog: {
                    pattern,
                    input: input.slice(0, 100), // never log full payload
                    timestamp: new Date()
                }
            }
        },
        { upsert: true, new: true }
    );

    console.warn(`⚠️ STRIKE ${data.count}/${AUTO_BAN_THRESHOLD}: ${phoneNumber} — ${pattern}`);

    // Auto-ban at threshold
    if (data.count >= AUTO_BAN_THRESHOLD) {
        await banUser(phoneNumber, `Auto-banned: ${AUTO_BAN_THRESHOLD} strikes — ${pattern}`, 'system');
        strikeMap.delete(phoneNumber);
        return true; // was auto-banned
    }

    return false;
}

/**
 * Get all banned users.
 */
async function getBannedUsers() {
    return await BannedUser.find({}).lean();
}

/**
 * Get users with strikes but not yet banned.
 */
async function getThreatLog() {
    return await BannedUser.find({ bannedBy: { $exists: false } }).lean();
}

module.exports = {
    isBanned,
    banUser,
    unbanUser,
    recordStrike,
    getBannedUsers,
    getThreatLog
};