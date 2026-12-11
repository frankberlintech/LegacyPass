const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    phoneNumber: { type: String, required: true, unique: true },

    isAuthorized: { type: Boolean, default: false },

    role: {
        type: String,
        enum: ['user', 'admin', 'support'],
        default: 'user'
    },

    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);