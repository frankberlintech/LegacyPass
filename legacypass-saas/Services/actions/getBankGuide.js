const LegalResource = require('../../models/LegalResource');
const UserSession = require('../../models/UserSession');
const CtaAnalytics = require('../../models/CtaAnalytics');

module.exports = async ({ session, action }) => {
    const bankKey = action.bankKey;
    const roleKey = session.context?.selectedRole || null;

    console.log('🔍 GET_BANK_GUIDE:', { bankKey, roleKey });

    try {
        // 1. ROLE GUIDE (optional)
        const roleGuide = roleKey
            ? await LegalResource.findOne({ type: 'role', key: roleKey }).lean()
            : null;

        // 2. BANK GUIDE (primary source)
        const bankGuide = await LegalResource.findOne({
            type: 'bank',
            key: bankKey
        }).lean();

        // 3. GENERIC FALLBACK (only if bank missing)
        const genericGuide = !bankGuide
            ? await LegalResource.findOne({ type: 'institution', key: 'bank' }).lean()
            : null;

        let msg = '';

        // =========================
        // ROLE SECTION
        // =========================
        if (roleGuide?.claimProcess?.length) {
            msg += `👤 *${roleGuide.name} — Your Responsibilities*\n\n`;
            msg += roleGuide.claimProcess.map((s, i) => `${i + 1}. ${s}`).join('\n');
            msg += '\n\n';
        }

        // =========================
        // BANK SECTION
        // =========================
        const guide = bankGuide || genericGuide;

        if (!guide || !guide.tips) {
            const fallback = `⚠️ *Guide Not Available*\n\nNo claim process found for this bank.\n\nPlease contact support for assistance.\n\n0. Back`;
            session.context = session.context || {};
            session.context.guideMessage = fallback;

            await UserSession.findByIdAndUpdate(session._id, {
                $set: { 'context.guideMessage': fallback }
            });
            return;
        }

        msg += `🏦 *${guide.name} — Claim Process*\n\n`;
        msg += guide.tips;
        msg += `\n\n⚠️ *Important*\n`;
        msg += `• All documents must be original or certified copies\n`;
        msg += `• Follow up if no response within expected timeline`;
        msg += `\n\n———————————\n`;
        msg += `💡 _Need help drafting your claim letter?_\n`;
        msg += `_Select *2. Generate Claim Letter* for assistance._`;
        msg += `\n\n0. Back`;

        session.context = session.context || {};
        session.context.guideMessage = msg;

        // Persist to Mongo so it survives next request's session fetch
        await UserSession.findByIdAndUpdate(session._id, {
            $set: { 'context.guideMessage': msg }
        });

        // Track CTA analytics — non-blocking
        try {
            await CtaAnalytics.create({
                userId: session.userId || session.phoneNumber || null,
                sessionId: session._id?.toString() || null,
                bankKey,
                roleKey,
                type: 'bank_guide_cta'
            });
        } catch (err) {
            console.error('⚠️ CTA analytics failed:', err.message);
        }

        console.log('✅ Guide generated successfully');

    } catch (err) {
        console.error('❌ GET_BANK_GUIDE error:', err.message);

        const errorMsg = `⚠️ *System Error*\n\nUnable to load guide. Please try again.\n\n0. Back`;
        session.context = session.context || {};
        session.context.guideMessage = errorMsg;

        await UserSession.findByIdAndUpdate(session._id, {
            $set: { 'context.guideMessage': errorMsg }
        }).catch(() => {});
    }
};