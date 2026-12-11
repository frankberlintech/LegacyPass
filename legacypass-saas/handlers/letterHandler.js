const { ai, document, audit } = require('../Services');
const { MessageMedia } = require('whatsapp-web.js');
const { client } = require('../whatsapp-client');

module.exports = async function letterHandler(text, session, senderId) {

    // Only trigger on correct workflow stage
    if (session.currentStage !== 'generate_premium_letter') {
        return null;
    }

    try {

        const bankName = session.context?.bankName || session.data?.bankName;
        const accountNum = session.context?.accountNum || session.data?.accountNum;

        if (!bankName) {
            return {
                text: "❌ Missing bank name. Please restart the process."
            };
        }

        // ================================
        // UX FEEDBACK (IMMEDIATE RESPONSE)
        // ================================
        await client.sendMessage(
            senderId,
            "⏳ Generating your official letter... please wait a moment."
        );

        // ================================
        // BACKGROUND PROCESSING
        // ================================
        setImmediate(async () => {
            try {

                // AI draft generation
                const draft = await ai.draftFormalLetter(
                    bankName,
                    session.context || session.data
                );

                // Document generation
                const doc = await document.generateEncryptedLetter(
                    bankName,
                    draft,
                    accountNum?.slice(-4) || '0000'
                );

                // Audit success
                await audit.logAction('LETTER_GENERATED', senderId);

                // Send final document
                const media = MessageMedia.fromFilePath(doc.filePath);
                await client.sendMessage(senderId, media);

                // Optional cleanup
                if (document.cleanupDocument) {
                    document.cleanupDocument(doc.filePath);
                }

            } catch (err) {

                console.error("Letter Generation Error:", err);

                await audit.logAction('LETTER_FAILED', senderId);

                await client.sendMessage(
                    senderId,
                    "⚠️ Failed to generate your letter. Please try again later."
                );
            }
        });

        // ================================
        // RETURN IMMEDIATELY (PIPELINE SAFE)
        // ================================
        return {
            text: "📄 Your letter is being prepared..."
        };

    } catch (err) {

        console.error("Letter Handler Fatal Error:", err);

        await audit.logAction('LETTER_HANDLER_ERROR', senderId);

        return {
            text: "⚠️ System error occurred while starting letter generation."
        };
    }
};