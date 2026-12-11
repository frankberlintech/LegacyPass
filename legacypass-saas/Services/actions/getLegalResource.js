const dataService = require('../dataService');
const UserSession = require('../../models/UserSession');

module.exports = async ({ session, action }) => {
    session.context = session.context || {};
    session.context.letterType = action.letterType;

    const requirements = await dataService.getRequirementsByType(action.letterType);
    session.context.requiredDocuments = requirements || [];

    await UserSession.findByIdAndUpdate(session._id, {
        $set: {
            'context.letterType': session.context.letterType,
            'context.requiredDocuments': session.context.requiredDocuments
        }
    });
};