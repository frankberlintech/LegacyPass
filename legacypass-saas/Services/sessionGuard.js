const WorkflowNode = require('../models/WorkflowNode');

/**
 * Dynamic in-memory cache (prevents DB spam)
 */
let ALLOWED_STAGES = new Set();
let lastLoaded = 0;
const CACHE_TTL = 60 * 1000; // 1 minute

/**
 * Load workflow stages from DB
 */
async function loadStages() {
    const now = Date.now();

    // simple cache
    if (now - lastLoaded < CACHE_TTL && ALLOWED_STAGES.size > 0) {
        return;
    }

    const nodes = await WorkflowNode.find({}, { key: 1 });
    ALLOWED_STAGES = new Set(nodes.map(n => n.key));

    lastLoaded = now;

    console.log("🧠 SessionGuard: stages loaded:", ALLOWED_STAGES.size);
}

/**
 * Validate session WITHOUT corrupting workflow state
 */
async function validateSession(session) {

    if (!session) return false;

    // ensure context always exists
    if (!session.context || typeof session.context !== "object") {
        session.context = {};
    }

    // ensure stages are loaded
    await loadStages();

    // ONLY warn, NEVER mutate workflow state
    if (!ALLOWED_STAGES.has(session.currentStage)) {
        console.warn(
            `⚠️ Unknown workflow stage detected: ${session.currentStage}`
        );
    }

    return true;
}

module.exports = {
    validateSession,
    loadStages
};