const { getRoadmapStatus } = require('../Services/roadmapService');

/**
 * Roadmap handler — triggered by workflowHandler when
 * session.currentStage === "roadmap_menu".
 *
 * This handler does NOT intercept raw text like the old version did
 * (text !== 'roadmap' guard). Instead it integrates cleanly with the
 * existing workflow: workflowHandler routes here via the action node
 * or menu prompt, and this handler is called as part of the handler
 * chain in server.js.
 *
 * Since workflowHandler already handles the routing and stage
 * transitions, this module is registered as a standalone action
 * (GET_ROADMAP) rather than a freestanding text-matching handler.
 */
module.exports = async ({ session }) => {
    try {
        const result = await getRoadmapStatus(session);

        if (!result.success) {
            return { text: "⚠️ Failed to load roadmap. Please try again." };
        }

        return { text: result.text };

    } catch (err) {
        console.error("Roadmap Handler Error:", err);
        return { text: "⚠️ Failed to load roadmap. Please try again." };
    }
};