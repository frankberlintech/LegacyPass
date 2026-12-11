const { Client, LocalAuth } = require('whatsapp-web.js');
const path = require('path');

const client = new Client({
    authStrategy: new LocalAuth({ 
        clientId: "adieu-legacy-pass",
        dataPath: path.join(__dirname, 'custom_session_dir') 
    }),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    },
    restartOnAuthFail: true
});

module.exports = { client };