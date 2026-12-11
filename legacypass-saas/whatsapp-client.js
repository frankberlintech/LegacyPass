const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log("🚀 Initializing WhatsApp client...");

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "legacypass-v2"
    }),

    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process',
            '--disable-gpu'
        ]
    }
});

// ================================
// QR CODE
// ================================
client.on('qr', (qr) => {
    console.log("🟡 SCAN THIS QR CODE:");
    qrcode.generate(qr, { small: true });
});

// ================================
// READY
// ================================
client.on('ready', () => {
    console.log("🟢 WhatsApp client is READY");
});

// ================================
// AUTH FAILURE
// ================================
client.on('auth_failure', (msg) => {
    console.log("🔴 AUTH FAILURE:", msg);
});

// ================================
// DISCONNECT
// ================================
client.on('disconnected', (reason) => {
    console.log("🔴 DISCONNECTED:", reason);
});

// ================================
// LOADING SCREEN DEBUG
// ================================
client.on('loading_screen', (percent, message) => {
    console.log(`🟡 LOADING: ${percent}% - ${message}`);
});

// client.initialize() removed — server.js handles this

module.exports = { client };