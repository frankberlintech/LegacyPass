const { markStep, getSteps, getRoadmapDisplay } = require('../roadmapService');
const UserSession = require('../../models/UserSession');

/**
 * MARK_STEP action
 *
 * Reads user's numeric choice from session.context.markStepChoice
 * (saved by the input node via saveAs: "markStepChoice").
 * Maps it to a real step ID from session.context.incompleteSteps
 * (persisted to Mongo by SHOW_MARK_STEPS on the previous request).
 *
 * Returns { text } directly so runActionNode surfaces it to the user.
 *
 * Security:
 * - Input validated as integer within bounds of incompleteSteps array
 * - Step ID comes from our server-side data, never raw user input
 * - Step ownership validated against user's role before marking
 * - incompleteSteps cleared after use to prevent replay
 */
module.exports = async ({ session }) => {
    const input = session.context?.markStepChoice;
    const incompleteSteps = session.context?.incompleteSteps || [];

    // Guard: pending list must exist and be non-empty
    if (!incompleteSteps.length) {
        return {
            text: '⚠️ Session expired. Please go back and view the roadmap again.\n\n0. Back'
        };
    }

    // Guard: input must be a valid positive integer within range
    const index = parseInt(input, 10) - 1;

    if (isNaN(index) || index < 0 || index >= incompleteSteps.length) {
        return {
            text: `⚠️ Invalid choice. Please enter a number between 1 and ${incompleteSteps.length}.\n\n0. Back`
        };
    }

    // Map number → step ID (safe: from our own server-side data)
    const stepId = incompleteSteps[index];

    // Validate step belongs to this user's role
    const steps = getSteps(session);
    const validIds = steps ? steps.map(s => s.id) : [];

    if (!validIds.includes(stepId)) {
        return {
            text: '⚠️ Invalid step. Please go back and try again.\n\n0. Back'
        };
    }

    // Mark the step as complete
    await markStep(session, stepId);

    // Clear incompleteSteps and markStepChoice to prevent replay
    session.context.incompleteSteps = [];
    session.context.markStepChoice = null;

    await UserSession.findByIdAndUpdate(session._id, {
        $set: {
            'context.incompleteSteps': [],
            'context.markStepChoice': null
        }
    });

    console.log(`✅ MARK_STEP: ${stepId} marked for ${session.phoneNumber}`);

    // Return updated roadmap so user sees the tick immediately
    const updatedDisplay = getRoadmapDisplay(session);

    return {
        text: `✅ *Step marked as complete!*\n\n${updatedDisplay}`
    };
};