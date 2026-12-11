const crypto = require('crypto');
const { initializePayment, EXPECTED_AMOUNT_KOBO } = require('../paystack');
const UserSession = require('../../models/UserSession');
const audit = require('../audit');
const { client } = require('../../whatsapp-client');

function generateReference(phoneNumber) {
    const timestamp = Date.now();

    return 'LP-' + crypto
        .createHash('sha256')
        .update(`${phoneNumber}-${timestamp}`)
        .digest('hex')
        .slice(0, 12)
        .toUpperCase();
}

module.exports = async ({ session, senderId }) => {

    console.log('🔥 PROCESS_PAYMENT STARTED');

    try {

        // =========================
        // STEP 1: INIT CONTEXT
        // =========================
        const phoneNumber = session.phoneNumber;

        const email =
            session.context?.email ||
            `${phoneNumber.replace(/[^0-9]/g, '')}@legacypass.ng`;

        const reference = generateReference(phoneNumber);

        console.log('📌 STEP 1: DATA READY', { phoneNumber, email, reference });

        // =========================
        // STEP 2: SAVE STATE
        // =========================
        await UserSession.findByIdAndUpdate(session._id, {
            $set: {
                'context.paymentReference': reference,
                'context.paymentStatus': 'PENDING'
            }
        });

        console.log('📌 STEP 2: SESSION UPDATED');

        session.context = session.context || {};
        session.context.paymentReference = reference;
        session.context.paymentStatus = 'PENDING';

        // =========================
        // STEP 3: PAYSTACK INIT
        // =========================
        console.log('📌 STEP 3: CALLING PAYSTACK');

        const paymentData = await initializePayment(
            email,
            reference,
            phoneNumber,
            session._id.toString(),
            { phoneNumber, reference }
        );

        console.log('📌 STEP 4: PAYSTACK RESPONSE:', paymentData);

        if (!paymentData || !paymentData.authorization_url) {
            throw new Error('Paystack did not return authorization_url');
        }

        // =========================
        // STEP 5: AUDIT LOG
        // =========================
        await audit.logAction('PAYMENT_INITIALIZED', {
            phoneNumber,
            reference,
            amount: EXPECTED_AMOUNT_KOBO
        });

        console.log('📌 STEP 5: AUDIT LOGGED');

        // =========================
        // STEP 6: SEND WHATSAPP LINK
        // =========================
        console.log('📌 STEP 6: SENDING WHATSAPP MESSAGE');

        await client.sendMessage(
            senderId,
            `💳 *Complete Your Payment*\n\n` +
            `Amount: ₦1,999\n` +
            `Reference: ${reference}\n\n` +
            `Pay here:\n${paymentData.authorization_url}\n\n` +
            `⚠️ Letter auto-generates after payment.`
        );

        console.log('📨 PAYMENT LINK SENT SUCCESSFULLY');

    } catch (err) {

        console.error('❌ PROCESS_PAYMENT FAILED AT SOME STEP:');
        console.error(err.message);
        console.error(err.stack);

        await audit.logAction('PAYMENT_INIT_FAILED', {
            phoneNumber: session.phoneNumber,
            error: err.message
        });

        try {
            await client.sendMessage(
                senderId,
                '⚠️ Payment system error. Please try again shortly.'
            );
        } catch (e) {
            console.error('❌ WHATSAPP FALLBACK FAILED:', e.message);
        }
    }
};