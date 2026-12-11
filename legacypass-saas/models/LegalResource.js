const mongoose = require('mongoose');

const LegalResourceSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['role', 'institution', 'bank'],
        index: true,
        required: true
    },

    key: {
        type: String,
        index: true,
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        default: null
    },

    // ===============================
    // LEGACY FIELDS (DO NOT REMOVE)
    // ===============================
    requirements: {
        type: String,
        default: null
    },

    tips: {
        type: String,
        default: null
    },

    claimProcess: [{
        type: String,
        trim: true
    }],

    deceasedRequirements: [{
        type: String,
        trim: true
    }],

    nextOfKinRequirements: [{
        type: String,
        trim: true
    }],

    requiredDocuments: [{
        type: String,
        trim: true
    }],

    eligibilityRequirements: [{
        type: String,
        trim: true
    }],

    faqs: [{
        question: { type: String, trim: true },
        answer: { type: String, trim: true }
    }],

    timelines: {
        averageProcessingTime: { type: String, default: null },
        notes: { type: String, default: null }
    },

    // ==========================================
    // 🆕 SAFE UPGRADE LAYER (NO BREAKING CHANGES)
    // ==========================================

    primaryGuide: {
        title: {
            type: String,
            default: null
        },
        steps: [
            {
                title: { type: String, default: null },
                detail: { type: String, default: null }
            }
        ]
    },

    meta: {
        aliases: [{
            type: String,
            trim: true
        }],

        confidenceKeys: [{
            type: String,
            trim: true
        }],

        priority: {
            type: Number,
            default: 1
        },

        tags: [{
            type: String,
            trim: true
        }]
    }

}, {
    timestamps: true,
    strict: true
});

// Compound index for efficient lookup
LegalResourceSchema.index({ type: 1, key: 1 }, { unique: true });

module.exports = mongoose.model(
    'LegalResource',
    LegalResourceSchema,
    'legal_resources'
);