const adminOS = require("../services/adminOS");
const audit = require("../services/audit");

// ================================
// ADMIN HANDLER (SAFE WRAPPER)
// ================================
module.exports = async (text, session, senderId) => {

    try {

        const input = (text || "").trim();

        // SAFE ROLE CHECK (prevents crash)
        const role = (adminOS.getRole)
            ? await adminOS.getRole(senderId)
            : "USER";

        if (role === "USER") return null;

        // =========================
        // ADMIN PANEL
        // =========================
        if (input === "!admin") {

            audit.logAction({
                action: "ADMIN_PANEL_OPENED",
                senderId
            });

            return {
                text: `🛠️ LegacyPass Admin OS\nRole: ${role}`
            };
        }

        // =========================
        // SAFE EXIT FOR NOW
        // =========================
        return null;

    } catch (err) {
        console.error("ADMIN_HANDLER_ERROR:", err.message);
        return null;
    }
};