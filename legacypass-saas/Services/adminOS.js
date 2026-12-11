const adminOS = require("./adminOS");

async function handleAdminOS(text, senderId, client) {

    const input = text.trim();

    // ================================
    // SYSTEM STATUS
    // ================================
    if (input === "!status") {
        return {
            text: JSON.stringify(adminOS.getSystemStatus(), null, 2)
        };
    }

    // ================================
    // ANALYTICS DASHBOARD
    // ================================
    if (input === "!analytics") {
        const data = await adminOS.getAnalytics();

        return {
            text: `
📊 ADMIN OS ANALYTICS

Requests: ${data.requests}
Tokens: ${data.tokens}
Cost: ₦${(data.costKobo / 100).toFixed(2)}
            `
        };
    }

    // ================================
    // SESSION STATS
    // ================================
    if (input === "!sessions") {
        const data = await adminOS.getSessionStats();

        return {
            text: `👥 Active Sessions: ${data.activeSessions}`
        };
    }

    // ================================
    // MAINTENANCE MODE
    // ================================
    if (input === "!maintenance on") {
        adminOS.setSystemState({ maintenance: true });

        return { text: "🛑 Maintenance mode ENABLED" };
    }

    if (input === "!maintenance off") {
        adminOS.setSystemState({ maintenance: false });

        return { text: "🟢 Maintenance mode DISABLED" };
    }

    // ================================
    // BROADCAST (SUPER ADMIN ONLY)
    // ================================
    if (input.startsWith("!broadcast")) {
        const msg = input.replace("!broadcast", "").trim();

        if (!msg) return { text: "Usage: !broadcast <message>" };

        await adminOS.broadcast(client, msg);

        return { text: "📢 Broadcast sent" };
    }

    return null;
}

module.exports = { handleAdminOS };