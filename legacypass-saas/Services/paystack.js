const axios = require('axios');

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
const BASE_URL = process.env.BASE_URL;

const EXPECTED_AMOUNT_KOBO = 199900; // ₦1,999

/**
 * VALIDATION LAYER (IMPORTANT)
 */
function validateInitParams(email, reference, phoneNumber, sessionId) {
    if (!PAYSTACK_SECRET) {
        throw new Error('PAYSTACK_SECRET_KEY not configured');
    }

    if (!BASE_URL) {
        throw new Error('BASE_URL not configured (required for callback_url)');
    }

    if (!email) throw new Error('email is required');
    if (!reference) throw new Error('reference is required');
    if (!phoneNumber) throw new Error('phoneNumber is required');
    if (!sessionId) throw new Error('sessionId is required');
}

/**
 * Initialize Paystack transaction
 */
async function initializePayment(email, reference, phoneNumber, sessionId, extraMeta = {}) {

    validateInitParams(email, reference, phoneNumber, sessionId);

    try {

        const payload = {
            email,
            amount: EXPECTED_AMOUNT_KOBO,
            reference,

            // IMPORTANT: webhook-safe callback
            callback_url: `${BASE_URL}/payment/callback`,

            // CRITICAL: webhook identity layer
            metadata: {
                phoneNumber,
                sessionId,
                product: 'claim_letter',
                reference, // redundancy for safety
                ...extraMeta
            }
        };

        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            payload,
            {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET}`,
                    'Content-Type': 'application/json'
                },
                timeout: 15000
            }
        );

        if (!response.data || !response.data.status) {
            throw new Error('Invalid Paystack response');
        }

        return response.data.data;

    } catch (err) {

        console.error('❌ PAYSTACK INIT ERROR:', {
            message: err.message,
            response: err.response?.data
        });

        throw new Error(
            err.response?.data?.message ||
            err.message ||
            'Paystack initialization failed'
        );
    }
}

/**
 * Verify transaction (backup safety layer)
 */
async function verifyPayment(reference) {

    if (!PAYSTACK_SECRET) {
        throw new Error('PAYSTACK_SECRET_KEY not configured');
    }

    if (!reference) {
        throw new Error('reference is required');
    }

    try {

        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET}`
                },
                timeout: 15000
            }
        );

        return response.data.data;

    } catch (err) {

        console.error('❌ PAYSTACK VERIFY ERROR:', {
            message: err.message,
            response: err.response?.data
        });

        throw new Error('Payment verification failed');
    }
}

module.exports = {
    initializePayment,
    verifyPayment,
    EXPECTED_AMOUNT_KOBO
};