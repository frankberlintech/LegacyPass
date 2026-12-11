function formatRoadmap(status) {

    // Defensive check 1: ensure array
    if (!Array.isArray(status)) {
        return "⚠️ Unable to load roadmap at this time.";
    }

    let msg = "🗺️ *Your Probate Journey Tracker*\n\n";

    status.forEach(step => {

        // Defensive check 2: ensure object
        if (!step || typeof step !== 'object') return;

        const icon = step.isDone === true ? "✅" : "⬜";

        const label =
            typeof step.number === 'number'
                ? `Phase ${step.number}`
                : "Step";

        msg += `${icon} ${label}\n`;
    });

    return msg.trim();
}

module.exports = { formatRoadmap };