const { getRoadmapStatus } = require('../roadmapService');

module.exports = async ({ session }) => {
    try {
        const result = await getRoadmapStatus(session);

        if (!result.success) {
            return { text: "⚠️ Failed to load roadmap. Please try again." };
        }

        return { text: result.text };

    } catch (err) {
        console.error("GET_ROADMAP action error:", err);
        return { text: "⚠️ Failed to load roadmap. Please try again." };
    }
};