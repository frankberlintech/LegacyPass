const mongoose = require('mongoose');

const BannedUserSchema = new mongoose.Schema({
    phoneNumber: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    reason: {
        type: String,
        default: 'Auto-banned: suspicious activity'
    },
    bannedBy: {
        type: String,
        default: 'system'
    },
    threatLog: [{
        pattern: String,
        input: String,
        timestamp: { type: Date, default: Date.now }
    }],
    strikeCount: {
        type: Number,
        default: 0
    },
    bannedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('BannedUser', BannedUserSchema, 'banned_users');