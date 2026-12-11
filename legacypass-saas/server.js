require('dotenv').config();

const { connectDB } = require('./db');
const { client } = require('./whatsapp-client');
const { MessageMedia } = require('whatsapp-web.js');

// ================================
// SCHEDULER
// ================================
require('./scheduler/reportScheduler')();
require('./Services/registry-loader')();
require('./workers/letterWorker');
require('./workers/paymentEventWorker');

// ================================
// HTTP SERVER (WEBHOOKS)
// ================================
const express = require('express');
const app = express();
app.use(express.json());

const webhookHandler = require('./payment/webhook');
app.post('/webhook/paystack', webhookHandler);

app.listen(process.env.PORT || 3000, () => {
    console.log(`🌐 Webhook server running on port ${process.env.PORT || 3000}`);
});

// ================================
// SERVICES
// ================================
let sessionService,
    adminControl,
    isRateLimited,
    sanitizeInput,
    validateSession;

try {
    sessionService = require('./Services/sessionService');
    adminControl = require('./Services/adminControl');
    ({ isRateLimited } = require('./Services/rateLimiter'));
    ({ sanitizeInput } = require('./Services/inputSanitizer'));
    ({ validateSession } = require('./Services/sessionGuard'));
} catch (err) {
    console.error("⚠️ Service load error:", err.message);
}

// Pass client to adminControl for broadcast functionality
client.on('ready', () => {
    if (adminControl?.setClient) {
        adminControl.setClient(client);
    }
});

// ================================
// HANDLERS
// ================================
const handlers = [];

const handlerList = [
    './handlers/workflowHandler',
    './handlers/roadmapHandler',
    './handlers/letterHandler',
    './handlers/adminHandler'
];

for (const h of handlerList) {
    try {
        const mod = require(h);

        const fn =
            typeof mod === 'function'
                ? mod
                : mod?.handler ||
                  mod?.handle ||
                  mod?.handleInput ||
                  mod?.handleAction;

        if (typeof fn === 'function') {
            handlers.push(fn);
        } else {
            console.warn(`⚠️ Invalid handler export: ${h}`);
        }

    } catch (err) {
        console.warn(`⚠️ Missing handler skipped: ${h}`);
    }
}

// ================================
// FLOOD CONTROL
// ================================
const floodMap = new Map();
const FLOOD_LIMIT = 12;
const FLOOD_WINDOW = 60000;

function isFlooding(userId) {
    const now = Date.now();

    if (!floodMap.has(userId)) {
        floodMap.set(userId, { count: 1, start: now });
        return false;
    }

    const data = floodMap.get(userId);

    if (now - data.start > FLOOD_WINDOW) {
        floodMap.set(userId, { count: 1, start: now });
        return false;
    }

    data.count++;
    return data.count > FLOOD_LIMIT;
}

// ================================
// MESSAGE DEDUPLICATION
// ================================
const processedMessages = new Set();

function isDuplicate(messageId) {
    if (processedMessages.has(messageId)) return true;
    processedMessages.add(messageId);
    setTimeout(() => processedMessages.delete(messageId), 10000);
    return false;
}

// ================================
// PROCESSING LOCK
// ================================
const processingLock = new Map();

async function withLock(userId, fn) {
    while (processingLock.get(userId)) {
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    processingLock.set(userId, true);
    try {
        return await fn();
    } finally {
        processingLock.delete(userId);
    }
}

// ================================
// MESSAGE ENGINE
// ================================
client.on('message', async (message) => {

    if (message.from === 'status@broadcast') return;
    if (isDuplicate(message.id._serialized)) return;

    const senderId = message.from;

    await withLock(senderId, async () => {

        try {

            const text = sanitizeInput(message.body || "");

            // ADMIN SHORTCUT — awaited for async ban/broadcast commands
            const adminResponse = await adminControl?.handleAdminCommand?.(text, senderId);
            if (adminResponse) {
                return client.sendMessage(senderId, adminResponse);
            }

            // MAINTENANCE MODE
            if (!adminControl?.status?.()) {
                return client.sendMessage(senderId, "⚠️ System under maintenance.");
            }

            // FLOOD CONTROL
            if (isFlooding(senderId)) {
                return client.sendMessage(senderId, "⚠️ Too many requests. Slow down.");
            }

            // RATE LIMIT
            if (isRateLimited?.(senderId)) {
                return client.sendMessage(senderId, "⚠️ You are sending messages too fast.");
            }

            // BAN CHECK
            const { isBanned } = require('./Services/banService');
            if (await isBanned(senderId)) return;

            // SESSION
            let session = await sessionService.getOrCreate(senderId);

            if (validateSession) validateSession(session);

            // ROUTING
            const response = await safeRoute(text, session, senderId);

            await sendResponse(senderId, response);

        } catch (err) {
            console.error("CRITICAL_ERROR:", err);
            await client.sendMessage(senderId, "⚠️ System error occurred.");
        }

    });
});

// ================================
// ROUTER
// ================================
async function safeRoute(text, session, senderId) {

    for (const handler of handlers) {
        try {

            const result = await handler(text, session, senderId);

            console.log("HANDLER RESULT:", result);

            if (
                result &&
                typeof result === "object" &&
                (result.text || result.mediaPath || result.loading)
            ) {
                return result;
            }

        } catch (err) {
            console.error("Handler error:", err.message);
        }
    }

    return {
        text: "👋 Welcome to LegacyPass\nSelect an option to continue."
    };
}

// ================================
// RESPONSE SENDER
// ================================
async function sendResponse(senderId, response) {

    if (!response) return;

    try {

        if (response.text) {
            await client.sendMessage(senderId, response.text);
        }

        if (response.mediaPath) {
            const media = MessageMedia.fromFilePath(response.mediaPath);
            await client.sendMessage(senderId, media, {
                caption: "📄 Document ready"
            });
        }

    } catch (err) {
        console.error("SEND_ERROR:", err.message);
    }
}

// ================================
// ERROR HANDLING
// ================================
process.on('uncaughtException', err => {
    console.error("UNCAUGHT_EXCEPTION:", err.message);
});

process.on('unhandledRejection', err => {
    console.error("UNHANDLED_REJECTION:", err?.message || err);
});

// ================================
// START APP
// ================================
async function startApp() {
    try {
        console.log("🔄 Connecting to MongoDB...");

        await connectDB();

        console.log("🟢 MongoDB connected");
        console.log("🚀 Initializing WhatsApp...");

        client.initialize();

    } catch (err) {
        console.error("🔴 Startup failed:", err.message);
    }
}

startApp();