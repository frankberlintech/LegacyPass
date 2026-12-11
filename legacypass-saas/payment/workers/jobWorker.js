// services/workers/paymentWorker.js (OR your existing file)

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

        const session = await UserSession.findById(payload.sessionId);

        if (!session) return;

        if (session.context?.paymentStatus !== 'VERIFIED') return;

        if (session.context?.letterGenerated) return;

        const context = session.context || {};

        if (!context.institutionName || !context.fullName) {
            await client.sendMessage(
                payload.phoneNumber,
                "⚠️ Missing data. Please restart process."
            );
            return;
        }

        // notify user
        await client.sendMessage(
            payload.phoneNumber,
            "✅ Payment confirmed!\n📄 Generating your letter..."
        );

        // generate AI letter
        const draft = await ai.draftFormalLetter(
            context.institutionName,
            context
        );

        const doc = await document.generateEncryptedLetter(
            context.institutionName,
            draft,
            context.accountNum?.slice(-4) || '0000'
        );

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

        const media = MessageMedia.fromFilePath(doc.filePath);

        await client.sendMessage(payload.phoneNumber, media);

        console.log('📄 LETTER SENT SUCCESSFULLY');

    } catch (err) {
        console.error('LETTER WORKER ERROR:', err);
    }
});