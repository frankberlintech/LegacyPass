const eventBus = require('../services/eventBus');
const UserSession = require('../models/UserSession');
const ai = require('../services/aiservice');
const document = require('../services/documentService');
const audit = require('../services/audit');
const { client } = require('../whatsapp-client');
const { MessageMedia } = require('whatsapp-web.js');

eventBus.on('PAYMENT_VERIFIED', async (payload) => {

    try {
        console.log('🚀 PAYMENT VERIFIED EVENT RECEIVED');

        const session = await UserSession.findOne({
            phoneNumber: payload.phoneNumber
        });

        if (!session) {
            console.log('⚠️ SESSION NOT FOUND');
            return;
        }

        // 🔒 MUST be verified
        if (session.context?.paymentStatus !== 'VERIFIED') {
            console.log('⚠️ PAYMENT NOT VERIFIED IN DB');
            return;
        }

        // 🔒 IDEMPOTENCY GUARD (IMPORTANT)
        if (session.context?.letterGenerated === true) {
            console.log('⚠️ LETTER ALREADY GENERATED');
            return;
        }

        const context = session.context || {};

        // =========================
        // VALIDATION SAFETY LAYER
        // =========================
        if (!context.institutionName || !context.fullName) {
            await client.sendMessage(
                payload.phoneNumber,
                "⚠️ Missing required data. Please restart the process."
            );
            return;
        }

        // Notify user
        await client.sendMessage(
            payload.phoneNumber,
            "✅ Payment confirmed!\n\n📄 Generating your official claim letter..."
        );

        // =========================
        // AI GENERATION
        // =========================
        const draft = await ai.draftFormalLetter(
            context.institutionName,
            context
        );

        const doc = await document.generateEncryptedLetter(
            context.institutionName,
            draft,
            context.accountNum?.slice(-4) || '0000'
        );

        // Mark as generated (IMPORTANT)
        await UserSession.findByIdAndUpdate(session._id, {
            $set: {
                'context.letterGenerated': true,
                'context.letterPath': doc.filePath
            }
        });

        await audit.logAction('LETTER_GENERATED', {
            phoneNumber: payload.phoneNumber,
            reference: payload.reference
        });

        // =========================
        // SEND FILE
        // =========================
        const media = MessageMedia.fromFilePath(doc.filePath);

        await client.sendMessage(payload.phoneNumber, media);

        console.log('📄 LETTER SENT SUCCESSFULLY');

    } catch (err) {

        console.error('LETTER WORKER ERROR:', err);

        await audit.logAction('LETTER_FAILED', {
            phoneNumber: payload.phoneNumber,
            error: err.message
        });

        try {
            await client.sendMessage(
                payload.phoneNumber,
                "⚠️ We could not generate your letter. Please contact support."
            );
        } catch (e) {
            console.error('FATAL WHATSAPP ERROR:', e.message);
        }
    }
});