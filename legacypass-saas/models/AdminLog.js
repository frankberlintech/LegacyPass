const mongoose = require('mongoose');

/**
 * ADMIN ACTION LOGS
 * Tracks all admin commands and actions
 */
const AdminLogSchema = new mongoose.Schema({
    adminId: {
        type: String,
        required: true
    },

    action: {
        type: String,
        required: true
    },

    targetUser: {
        type: String,
        default: null
    },

    status: {
        type: String,
        enum: ['success', 'failed', 'pending'],
        default: 'success'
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

module.exports = mongoose.model('AdminLog', AdminLogSchema);