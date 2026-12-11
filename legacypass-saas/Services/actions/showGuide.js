const UserSession = require('../../models/UserSession');

/**
 * SHOW_GUIDE action handler
 *
 * Reads guide content from session.context.guideMessage (set and
 * persisted to Mongo by GET_BANK_GUIDE or GET_INSTITUTION_GUIDE)
 * and returns it as display text.
 *
 * Clears guideMessage in both memory and Mongo after displaying
 * so stale content never bleeds into future guide or roadmap requests.
 */
module.exports = async ({ session }) => {
    const guide = session.context?.guideMessage;

    if (!guide) {
        return {
            text: '⚠️ Guide not available. Please go back and try again.\n\n0. Back'
        };
    }

    // Clear from memory
    session.context.guideMessage = null;

    // Clear from Mongo — prevents stale guide showing on next request
    await UserSession.findByIdAndUpdate(session._id, {
        $set: { 'context.guideMessage': null }
    });

    return { text: guide };
};