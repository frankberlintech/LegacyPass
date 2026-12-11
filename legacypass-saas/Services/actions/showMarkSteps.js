const { getSteps } = require('../roadmapService');
const UserSession = require('../../models/UserSession');

/**
 * SHOW_MARK_STEPS action
 *
 * Builds a dynamic menu of incomplete steps.
 * Returns { text } directly (surfaced by runActionNode's actionResult.text path).
 * Persists incompleteSteps to Mongo so MARK_STEP can validate
 * the user's choice on the next request without trusting raw input.
 *
 * Security: step IDs come from server-side ROADMAP_STEPS definition only.
 * User only provides a number; MARK_STEP maps it back to a real step ID.
 */
module.exports = async ({ session }) => {
    const steps = getSteps(session);
    const progress = session.context?.roadmapProgress || [];

    if (!steps) {
        return {
            text: '⚠️ No role selected yet. Please start a claim first.\n\n0. Back'
        };
    }

    const incomplete = steps.filter(s => !progress.includes(s.id));

    if (!incomplete.length) {
        return {
            text: '🎉 All steps are already completed! Well done.\n\n0. Back'
        };
    }

    // Persist incomplete step IDs to Mongo so MARK_STEP can safely
    // validate on the next request (session is re-fetched fresh each time)
    const incompleteIds = incomplete.map(s => s.id);
    session.context.incompleteSteps = incompleteIds;

    await UserSession.findByIdAndUpdate(session._id, {
        $set: { 'context.incompleteSteps': incompleteIds }
    });

    let msg = '✏️ *Which step did you complete?*\n\n';
    incomplete.forEach((step, i) => {
        msg += `${i + 1}. ${step.label}\n`;
    });
    msg += '\n0. Back';

    return { text: msg };
};