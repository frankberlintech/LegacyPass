const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '../legacy_audit.log');

/**
 * =========================
 * LOG ACTION (FIXED API)
 * =========================
 * Usage:
 * logAction(event, senderId, meta)
 */
function logAction(event, senderId = null, meta = {}) {
    try {
        const entry = {
            event,
            senderId,
            meta,
            timestamp: new Date().toISOString()
        };

        fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');

    } catch (err) {
        console.error("AUDIT WRITE ERROR:", err.message);
    }
}

/**
 * =========================
 * GET RECENT LOGS
 * =========================
 */
function getRecentLogs(limit = 10) {
    try {
        if (!fs.existsSync(LOG_FILE)) return [];

        const data = fs.readFileSync(LOG_FILE, 'utf8');

        return data
            .trim()
            .split('\n')
            .filter(Boolean)
            .map(line => {
                try {
                    return JSON.parse(line);
                } catch {
                    return null;
                }
            })
            .filter(Boolean)
            .slice(-limit);

    } catch (err) {
        console.error("AUDIT READ ERROR:", err.message);
        return [];
    }
}

module.exports = {
    logAction,
    getRecentLogs
};