const UserSession = require('../../models/UserSession');
const { markStep } = require('../roadmapService');

module.exports = async ({ session, action }) => {
    session.context = session.context || {};
    session.context[action.key] = action.value;

    await UserSession.findByIdAndUpdate(
        session._id,
        { $set: { [`context.${action.key}`]: action.value } }
    );

    // Auto-tick role_confirmed roadmap step when selectedRole is saved
    if (action.key === 'selectedRole' && action.value) {
        await markStep(session, 'role_confirmed');
    }
};