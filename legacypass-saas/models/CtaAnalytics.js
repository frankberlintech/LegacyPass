const mongoose = require('mongoose');

const CtaAnalyticsSchema = new mongoose.Schema({
    userId: {
        type: String,
        index: true
    },

    sessionId: {
        type: String,
        index: true
    },

    type: {
        type: String,
        default: 'claim_letter_cta'
    },

    bankKey: {
        type: String,
        index: true
    },

    roleKey: {
        type: String,
        default: null
    },

    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('CtaAnalytics', CtaAnalyticsSchema);