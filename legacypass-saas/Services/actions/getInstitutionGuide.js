const LegalResource = require('../../models/LegalResource');
const UserSession = require('../../models/UserSession');

function formatSteps(steps = []) {
    return steps
        .filter(Boolean)
        .map((step, i) => `${i + 1}. ${step}`)
        .join('\n');
}

module.exports = async ({ session, action }) => {
    const institutionKey = action.institutionKey;
    const roleKey = session.context?.selectedRole || null;

    console.log('🔍 GET_INSTITUTION_GUIDE called:', { institutionKey, roleKey });

    const [institutionGuide, roleGuide] = await Promise.all([
        LegalResource.findOne({ type: 'institution', key: institutionKey }).lean(),
        roleKey ? LegalResource.findOne({ type: 'role', key: roleKey }).lean() : null
    ]);

    session.context = session.context || {};

    let msg = '';

    if (roleGuide?.claimProcess?.length) {
        msg += `👤 *${roleGuide.name} — Your Responsibilities*\n\n`;
        msg += formatSteps(roleGuide.claimProcess);
        msg += '\n\n';
    }

    if (institutionGuide?.claimProcess?.length) {
        msg += `🏦 *${institutionGuide.name} — Claim Process*\n\n`;
        msg += formatSteps(institutionGuide.claimProcess);
        msg += '\n\n';
        msg += `⚠️ *Important*\n`;
        msg += `• All documents must be original or certified copies\n`;
        msg += `• Follow up if no response within expected timeline`;
    }

    msg += '\n\n0. Back';

    const finalMsg = msg || '⚠️ Guide not available. Please contact support.\n\n0. Back';

    session.context.guideMessage = finalMsg;

    // Persist to Mongo so it survives next request's session fetch
    await UserSession.findByIdAndUpdate(session._id, {
        $set: { 'context.guideMessage': finalMsg }
    });

    console.log('✅ Guide message set:', finalMsg.substring(0, 150));
};