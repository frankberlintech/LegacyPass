const eventBus = require('../Services/eventBus');
const UserSession = require('../models/UserSession');
const letterWorker = require('./letterWorker');
const audit = require('../Services/audit');

eventBus.on('PAYMENT_VERIFIED', async (data) => {

    try {

        console.log('🔥 PAYMENT_VERIFIED EVENT RECEIVED');

        const session = await UserSession.findById(data.sessionId);

        if (!session) {
            console.log('❌ Session not found in event worker');
            return;
        }

        // DOUBLE SAFETY CHECK
        if (session.context?.paymentStatus !== 'VERIFIED') {
            console.log('⚠️ Payment not confirmed in DB');
            return;
        }

        await audit.logAction('EVENT_PAYMENT_TRIGGERED', {
            phoneNumber: data.phoneNumber,
            reference: data.reference
        });

        // =========================
        // 🚀 AUTO LETTER GENERATION
        // =========================
        await letterWorker.generateLetter({
            session,
            phoneNumber: data.phoneNumber,
            context: session.context
        });

        console.log('📄 LETTER GENERATED FROM EVENT');

    } catch (err) {
        console.error('EVENT_WORKER_ERROR:', err);
    }
});