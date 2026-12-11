const UserSession = require('../../models/UserSession');

/**
 * CHECK_MEMBER action
 *
 * Runs when a user selects "Already a Member?" from the idle menu.
 * Checks whether the user has previously registered by verifying
 * session.context.fullName exists in MongoDB.
 *
 * If registered: returns null (workflowHandler proceeds normally
 * to member_menu via the node's next field).
 *
 * If NOT registered: overrides the stage to register_name so the
 * user is redirected to registration instead of member_menu, and
 * returns a message explaining why.
 *
 * Security: check is done against MongoDB-persisted data only —
 * never trusts in-memory session state alone.
 */
module.exports = async ({ session }) => {
    // Re-fetch from Mongo to get the true persisted state
    const fresh = await UserSession.findById(session._id).lean();
    const fullName = fresh?.context?.fullName;

    if (fullName) {
        // Valid member — proceed normally to member_menu
        // workflowHandler will use node.next which points to member_menu
        console.log(`✅ CHECK_MEMBER: ${session.phoneNumber} verified as member`);
        return null;
    }

    // Not a member — override stage to register_name
    console.warn(`⚠️ CHECK_MEMBER: ${session.phoneNumber} not registered, redirecting`);

    await UserSession.findByIdAndUpdate(session._id, {
        $set: {
            currentStage: 'register_name',
            lastInteraction: new Date()
        }
    });

    session.currentStage = 'register_name';

    return {
        text: "⚠️ No account found for your number.\n\nPlease register first.\n\n📝 Enter your Full Name:"
    };
};