const mongoose = require('mongoose');

/**
 * ASSET MODEL
 * Stores user financial or claimed assets
 */
const AssetSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    bankName: {
        type: String,
        required: true
    },

    accountHolder: {
        type: String,
        required: true
    },

    accountNumber: {
        type: String,
        default: null
    },

    encryptedData: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ['pending', 'verified', 'processed', 'rejected'],
        default: 'pending'
    },

    metadata: {
        type: Object,
        default: {}
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Asset', AssetSchema);