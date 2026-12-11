// payment/webhook.js (CLEAN OPTION A)

require('dotenv').config();

const crypto = require('crypto');
const UserSession = require('../models/UserSession');
const audit = require('../services/audit');
const eventBus = require('../services/eventBus');

const EXPECTED_AMOUNT = 199900;

function verifySignature(rawBody, signature) {
    const secret = process.env.PAYSTACK_SECRET_KEY;

    const hash = crypto
        .createHmac('sha512', secret)
        .update(rawBody)
        .digest('hex');

    return hash === signature;
}

module.exports = async function webhookHandler(req, res) {

    // respond immediately (CRITICAL)
    res.sendStatus(200);

    try {

        const rawBody = JSON.stringify(req.body);
        const signature = req.headers['x-paystack-signature'];

        if (!verifySignature(rawBody, signature)) {
            await audit.logAction('WEBHOOK_INVALID_SIGNATURE', {
                ip: req.ip
            });
            return;
        }

        const event = req.body;

        if (event.event !== 'charge.success') return;

        const data = event.data;

        if (data.amount !== EXPECTED_AMOUNT) return;
        if (data.status !== 'success') return;

        const { phoneNumber, sessionId } = data.metadata || {};
        const reference = data.reference;

        if (!phoneNumber || !sessionId || !reference) return;

        const session = await UserSession.findById(sessionId);

        if (!session) return;

        // idempotency
        if (session.context?.lastPaymentReference === reference) return;

        await UserSession.findByIdAndUpdate(session._id, {
            $set: {
                'context.paymentStatus': 'VERIFIED',
                'context.lastPaymentReference': reference,
                'context.paymentAmount': data.amount
            }
        });

        await audit.logAction('WEBHOOK_PAYMENT_VERIFIED', {
            phoneNumber,
            reference
        });

        // 🚀 ONLY JOB: EMIT EVENT
        eventBus.emit('PAYMENT_VERIFIED', {
            phoneNumber,
            sessionId: session._id,
            reference
        });

        console.log('🚀 PAYMENT_VERIFIED EVENT EMITTED');

    } catch (err) {
        console.error('WEBHOOK_ERROR:', err.message);
    }
};