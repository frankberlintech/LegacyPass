require('dotenv').config();

const { client } = require('./whatsapp-client');
const { MessageMedia } = require('whatsapp-web.js');
const fs = require('fs');
const path = require('path');

// ================================
// SERVICES
// ================================
const { audit } = require('./Services');
const sessionService = require('./Services/sessionService');

// ================================
// SECURITY LAYER
// ================================
const { isRateLimited } = require('./Services/rateLimiter');
const { sanitizeInput } = require('./Services/inputSanitizer');
const { validateSession } = require('./Services/sessionGuard');

// ================================
// PROMPT INJECTION FIREWALL
// ================================
const {
    detectInjection,
    logInjectionAttempt
} = require('./Services/promptFirewall');

// ================================
// HANDLERS (PIPELINE)
// ================================
const handlers = [
    require('./handlers/workflowHandler'),
    require('./handlers/roadmapHandler'),
    require('./handlers/letterHandler')
];

// ================================
// TEMP FILE CLEANUP
// ================================
const TEMP_DIR = path.join(__dirname, 'temp');

setInterval(() => {
    try {
        if (!fs.existsSync(TEMP_DIR)) return;

        const files = fs.readdirSync(TEMP_DIR);
        const now = Date.now();

        for (const file of files) {
            const filePath = path.join(TEMP_DIR, file);

            try {
                const stats = fs.statSync(filePath);
                const age = now - stats.mtimeMs;

                if (age > 1000 * 60 * 60) {
                    fs.unlinkSync(filePath);
                }

            } catch (err) {
                console.warn("Temp file skip error:", err.message);
            }
        }

    } catch (err) {
        console.error("TEMP_CLEANUP_ERROR:", err);
    }
}, 1000 * 60 * 60 * 24);

// ================================
// MESSAGE ENGINE
// ================================
client.on('message', async (message) => {

    if (message.from === 'status@broadcast') return;

    const senderId = message.from;

    try {

        // RATE LIMIT CHECK
        if (isRateLimited(senderId)) {
            return client.sendMessage(
                senderId,
                "⚠️ You are sending messages too fast. Please slow down."
            );
        }

        // SANITIZE INPUT
        const rawText = message.body;
        const text = sanitizeInput(rawText);

        // PROMPT INJECTION FIREWALL
        if (detectInjection(text)) {
            await logInjectionAttempt(senderId, text, audit);
            return client.sendMessage(
                senderId,
                "⚠️ Your request was blocked due to security policy."
            );
        }

        // SESSION
        let session = await sessionService.getOrCreate(senderId);

        // SESSION VALIDATION
        validateSession(session);

        await audit.logAction('MESSAGE_RECEIVED', senderId);

        // ROUTE MESSAGE
        const response = await routeMessage(text, session, senderId);

        // SEND RESPONSE
        await sendResponse(senderId, response);

    } catch (error) {

        console.error("CRITICAL_ERROR:", error);

        try {
            await audit.logAction('ERROR_CRITICAL', error.message || String(error));
        } catch (_) {}

        await client.sendMessage(
            senderId,
            "⚠️ System error. Please try again."
        );
    }
});

// ================================
// ROUTER
// ================================
async function routeMessage(text, session, senderId) {

    for (const handler of handlers) {

        try {
            const result = await handler(text, session, senderId);

            if (result) {
                if (!result.text && !result.mediaPath && !result.loading) {
                    console.warn("⚠️ Invalid handler response detected");
                }
                return result;
            }

        } catch (err) {
            console.error("Handler error:", err);

            try {
                await audit.logAction('HANDLER_ERROR', err.message || String(err));
            } catch (_) {}
        }
    }

    return {
        text: "👋 Welcome to LegacyPass\n\nSelect an option to continue."
    };
}

// ================================
// TRANSPORT LAYER
// ================================
async function sendResponse(senderId, response) {

    if (!response) return;

    try {

        if (response.loading) {
            await client.sendMessage(senderId, response.loading);
        }

        if (response.text) {
            await client.sendMessage(senderId, response.text);
        }

        if (response.mediaPath) {
            const media = MessageMedia.fromFilePath(response.mediaPath);
            await client.sendMessage(senderId, media, {
                caption: "📄 Your document is ready"
            });
        }

    } catch (err) {
        console.error("SEND_ERROR:", err);
    }
}

// ================================
// GRACEFUL SHUTDOWN
// ================================
process.on('SIGTERM', async () => {
    console.log('🛑 SIGTERM received. Shutting down gracefully...');

    try {
        await client.destroy();
        console.log('✅ WhatsApp client closed cleanly');
    } catch (err) {
        console.error('Shutdown error:', err);
    }

    process.exit(0);
});

// ================================
// GLOBAL ERROR HANDLING
// ================================
process.on('uncaughtException', async (err) => {
    console.error("UNCAUGHT_EXCEPTION:", err);

    try {
        await audit.logAction('FATAL_EXCEPTION', err.message || String(err));
    } catch (_) {}
});

process.on('unhandledRejection', async (err) => {
    console.error("UNHANDLED_REJECTION:", err);

    try {
        await audit.logAction('FATAL_REJECTION', err?.message || String(err));
    } catch (_) {}
});

// ================================
// START BOT
// ================================
client.initialize();