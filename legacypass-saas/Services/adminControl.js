const { isBanned, banUser, unbanUser, getBannedUsers } = require('./banService');
const BannedUser = require('../models/BannedUser');

let SYSTEM_ACTIVE = true;
let whatsappClient = null;

// Primary admin numbers — update with real numbers before launch
const SUPER_ADMINS = [
    "234XXXXXXXXXX@c.us"
];

// Runtime admins — cleared on restart
const runtimeAdmins = new Set();

function setClient(client) {
    whatsappClient = client;
}

function isAdmin(senderId) {
    return SUPER_ADMINS.includes(senderId) || runtimeAdmins.has(senderId);
}

function isSuperAdmin(senderId) {
    return SUPER_ADMINS.includes(senderId);
}

function shutdown(reason = "manual") {
    SYSTEM_ACTIVE = false;
    console.log("🛑 BOT DISABLED:", reason);
}

function start(reason = "manual") {
    SYSTEM_ACTIVE = true;
    console.log("🟢 BOT ENABLED:", reason);
}

function status() {
    return SYSTEM_ACTIVE;
}

/**
 * Main admin command handler.
 * Returns string response or null if not an admin command.
 */
async function handleAdminCommand(text, senderId) {

    if (!isAdmin(senderId)) return null;

    const cmd = text?.trim().toLowerCase();
    const raw = text?.trim();

    // ================================
    // SYSTEM COMMANDS
    // ================================
    if (cmd === "!shutdown") {
        shutdown("admin_command");
        return "🛑 Bot has been shutdown by admin.";
    }

    if (cmd === "!start") {
        start("admin_command");
        return "🟢 Bot has been restarted by admin.";
    }

    if (cmd === "!status") {
        return `📊 Bot Status: ${SYSTEM_ACTIVE ? "ACTIVE 🟢" : "OFFLINE 🔴"}`;
    }

    if (cmd === "!help") {
        return `🛡️ *Admin Commands*\n\n` +
            `!status — Bot status\n` +
            `!shutdown — Disable bot\n` +
            `!start — Enable bot\n` +
            `!banned — List banned users\n` +
            `!threats — View threat log\n` +
            `!ban <phone> — Ban a user\n` +
            `!unban <phone> — Unban a user\n` +
            `!broadcast <msg> — Send to all users\n` +
            `!addadmin <phone> — Add runtime admin\n` +
            `!deladmin <phone> — Remove runtime admin`;
    }

    // ================================
    // BAN COMMANDS
    // ================================
    if (cmd === "!banned") {
        const banned = await getBannedUsers();
        if (!banned.length) return "✅ No banned users.";

        let msg = `🚫 *Banned Users (${banned.length})*\n\n`;
        banned.forEach((u, i) => {
            msg += `${i + 1}. ${u.phoneNumber}\n`;
            msg += `   Reason: ${u.reason}\n`;
            msg += `   Strikes: ${u.strikeCount}\n\n`;
        });
        return msg;
    }

    if (cmd === "!threats") {
        const threats = await BannedUser.find({
            threatLog: { $exists: true, $not: { $size: 0 } }
        }).lean();

        if (!threats.length) return "✅ No threats detected.";

        let msg = `⚠️ *Threat Log (${threats.length} users)*\n\n`;
        threats.forEach((u, i) => {
            const latest = u.threatLog[u.threatLog.length - 1];
            msg += `${i + 1}. ${u.phoneNumber}\n`;
            msg += `   Strikes: ${u.strikeCount}\n`;
            msg += `   Latest: ${latest?.pattern}\n\n`;
        });
        return msg;
    }

    if (raw?.startsWith("!ban ")) {
        const phone = raw.split(" ")[1]?.trim();
        if (!phone) return "⚠️ Usage: !ban <phone>";

        const target = phone.includes("@c.us") ? phone : `${phone}@c.us`;
        await banUser(target, "Manual ban by admin", senderId);
        return `🚫 Banned: ${phone}`;
    }

    if (raw?.startsWith("!unban ")) {
        const phone = raw.split(" ")[1]?.trim();
        if (!phone) return "⚠️ Usage: !unban <phone>";

        const target = phone.includes("@c.us") ? phone : `${phone}@c.us`;
        await unbanUser(target);
        return `✅ Unbanned: ${phone}`;
    }

    // ================================
    // BROADCAST (SUPER ADMIN ONLY)
    // ================================
    if (raw?.startsWith("!broadcast ")) {
        if (!isSuperAdmin(senderId)) return "⛔ Super admin only.";
        if (!whatsappClient) return "⚠️ WhatsApp client not available.";

        const message = raw.slice("!broadcast ".length).trim();
        if (!message) return "⚠️ Usage: !broadcast <message>";

        const UserSession = require('../models/UserSession');
        const sessions = await UserSession.find(
            {},
            { phoneNumber: 1 }
        ).lean();

        if (!sessions.length) return "⚠️ No users found.";

        let sent = 0;
        let failed = 0;

        for (const session of sessions) {
            try {
                await whatsappClient.sendMessage(
                    session.phoneNumber,
                    `📢 *LegacyPass Update*\n\n${message}`
                );
                sent++;
                // Rate limit — 1 message per second to avoid WhatsApp flagging
                await new Promise(r => setTimeout(r, 1000));
            } catch (err) {
                failed++;
                console.error(`Broadcast failed for ${session.phoneNumber}:`, err.message);
            }
        }

        return `📢 Broadcast complete.\n✅ Sent: ${sent}\n❌ Failed: ${failed}`;
    }

    // ================================
    // ADMIN MANAGEMENT (SUPER ADMIN ONLY)
    // ================================
    if (raw?.startsWith("!addadmin ")) {
        if (!isSuperAdmin(senderId)) return "⛔ Super admin only.";
        const phone = raw.split(" ")[1]?.trim();
        if (!phone) return "⚠️ Usage: !addadmin <phone>";
        const target = phone.includes("@c.us") ? phone : `${phone}@c.us`;
        runtimeAdmins.add(target);
        return `✅ Admin added: ${phone}`;
    }

    if (raw?.startsWith("!deladmin ")) {
        if (!isSuperAdmin(senderId)) return "⛔ Super admin only.";
        const phone = raw.split(" ")[1]?.trim();
        if (!phone) return "⚠️ Usage: !deladmin <phone>";
        const target = phone.includes("@c.us") ? phone : `${phone}@c.us`;
        runtimeAdmins.delete(target);
        return `✅ Admin removed: ${phone}`;
    }

    return null;
}

module.exports = {
    setClient,
    isAdmin,
    shutdown,
    start,
    status,
    handleAdminCommand
};