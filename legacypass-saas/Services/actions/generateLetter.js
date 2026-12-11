const AIService = require('../aiservice');
const CtaAnalytics = require('../../models/CtaAnalytics');
const { markStep } = require('../roadmapService');

module.exports = async ({ session, action }) => {
    try {

        // Track CTA analytics — non-blocking, never crash main flow
        try {
            await CtaAnalytics.create({
                userId: session.userId || session.phoneNumber || null,
                sessionId: session._id?.toString() || null,
                bankKey: session.context?.selectedBank || null,
                roleKey: session.context?.selectedRole || null,
                type: 'claim_letter_cta'
            });
        } catch (err) {
            console.error('⚠️ CTA analytics failed:', err.message);
        }

        const letter = await AIService.generate("LETTER", {
            institutionName: session.context?.institutionName || null,
            userName: session.context?.fullName || "User",
            claimType: session.context?.letterType || null,
            requiredDocuments: session.context?.requiredDocuments || [],
            specialInstructions: action?.instructions || "None"
        });

        session.context = session.context || {};
        session.context.generatedLetter = letter;

        // Auto-tick letter_generated roadmap step
        if (letter?.success === true) {
            await markStep(session, 'letter_generated');
        }

        console.log('✅ Claim letter generated successfully');

        return { success: true, letter };

    } catch (err) {
        console.error('❌ generateLetter failed:', err.message);
        throw err;
    }
};