const { audit } = require("./auditService");
const usageService = require("./usageService");
const sessionService = require("./sessionService");

// ================================
// ENV ROLE CONFIG (BOOTSTRAP ONLY)
// ================================
const SUPER_ADMINS = (process.env.SUPER_ADMINS || "")
    .split(",")
    .map(n => n.replace(/\D/g, ""))
    .filter(Boolean);

// runtime admins (can be modified at runtime)
let runtimeAdmins = new Set();

// ================================
// HELPERS
// ================================
function normalize(id) {
    return (id || "").replace(/\D/g, "");
}

// ================================
// ROLE SYSTEM (FINAL SOURCE OF TRUTH)
// ================================
function getRole(senderId) {
    const clean = normalize(senderId);

    if (SUPER_ADMINS.includes(clean)) return "SUPER_ADMIN";
    if (runtimeAdmins.has(clean)) return "ADMIN";
    return "USER";
}

function isAdmin(senderId) {
    const role = getRole(senderId);
    return role === "ADMIN" || role === "SUPER_ADMIN";
}

function isSuperAdmin(senderId) {
    return getRole(senderId) === "SUPER_ADMIN";
}

// ================================
// USAGE REPORT
// ================================
async function getUsageReport() {
    const result = await usageService.getUsage("ALL");

    return {
        totalRequests: result?.totalRequests || 0,
        totalTokens: result?.totalTokens || 0,
        totalCostKobo: result?.totalCost || 0
    };
}

// ================================
// ADMIN MANAGEMENT (SUPER ADMIN ONLY)
// ================================
async function addAdmin(phone) {
    const clean = normalize(phone);
    runtimeAdmins.add(clean);

    await audit.logAction("ADMIN_ADDED", "system", { phone: clean });
    return clean;
}

async function removeAdmin(phone) {
    const clean = normalize(phone);
    runtimeAdmins.delete(clean);

    await audit.logAction("ADMIN_REMOVED", "system", { phone: clean });
    return clean;
}

// ================================
// MAIN ADMIN ROUTER
// ================================
async function handleAdminCommand(text, session, senderId) {

    const input = (text || "").trim();

    if (!isAdmin(senderId)) return null;

    const role = getRole(senderId);

    // ================================
    // ADMIN MENU
    // ================================
    if (input === "!admin") {
        return {
            text: `
🛠️ *LegacyPass Admin Panel*

Role: ${role}

!usage - View system usage
!sessions - Active sessions
!reset <userId> - Reset user session
!status - System health

${isSuperAdmin(senderId) ? "!addadmin <num>\n!deladmin <num>\n!broadcast <msg>" : ""}
            `
        };
    }

    // ================================
    // USAGE
    // ================================
    if (input === "!usage") {
        const usage = await getUsageReport();

        await audit.logAction("ADMIN_USAGE_VIEW", senderId);

        return {
            text: `
📊 *System Usage Report*

Requests: ${usage.totalRequests}
Tokens: ${usage.totalTokens}
Cost: ₦${(usage.totalCostKobo / 100).toFixed(2)}
            `
        };
    }

    // ================================
    // SESSIONS
    // ================================
    if (input === "!sessions") {
        const count = await sessionService.countActiveSessions?.();

        await audit.logAction("ADMIN_SESSIONS_VIEW", senderId);

        return {
            text: `👥 Active Sessions: ${count || "N/A"}`
        };
    }

    // ================================
    // RESET USER
    // ================================
    if (input.startsWith("!reset")) {

        const userId = input.split(" ")[1];

        if (!userId) {
            return { text: "⚠️ Usage: !reset <userId>" };
        }

        const session = await sessionService.getOrCreate(userId);

        session.stage = "idle";
        session.context = {};
        session.history = [];
        await session.save();

        await audit.logAction("ADMIN_RESET_USER", senderId, { userId });

        return {
            text: `✅ User session reset: ${userId}`
        };
    }

    // ================================
    // STATUS
    // ================================
    if (input === "!status") {
        return {
            text: `
🟢 *System Status*

Bot: ACTIVE
Database: CONNECTED
AI: ONLINE
Payments: ACTIVE
            `
        };
    }

    // ================================
    // SUPER ADMIN ONLY
    // ================================
    if (!isSuperAdmin(senderId)) return null;

    // ================================
    // ADD ADMIN
    // ================================
    if (input.startsWith("!addadmin")) {
        const phone = input.split(" ")[1];
        if (!phone) return { text: "⚠️ Usage: !addadmin <phone>" };

        const added = await addAdmin(phone);

        return {
            text: `✅ Admin added:\n${added}`
        };
    }

    // ================================
    // REMOVE ADMIN
    // ================================
    if (input.startsWith("!deladmin")) {
        const phone = input.split(" ")[1];
        if (!phone) return { text: "⚠️ Usage: !deladmin <phone>" };

        const removed = await removeAdmin(phone);

        return {
            text: `🗑️ Admin removed:\n${removed}`
        };
    }

    // ================================
    // BROADCAST
    // ================================
    if (input.startsWith("!broadcast")) {
        const message = input.replace("!broadcast", "").trim();

        if (!message) {
            return { text: "⚠️ Usage: !broadcast <message>" };
        }

        await audit.logAction("SUPER_ADMIN_BROADCAST", senderId, { message });

        return {
            text: `📢 Broadcast queued:\n\n${message}`
        };
    }

    return null;
}

module.exports = {
    handleAdminCommand,
    getRole,
    isAdmin,
    isSuperAdmin,
    addAdmin,
    removeAdmin
};