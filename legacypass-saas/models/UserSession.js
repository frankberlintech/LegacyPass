const mongoose = require('mongoose');

const UserSessionSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        // unified field used by workflowHandler
        currentStage: {
            type: String,
            default: 'idle',
            index: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        // stores user inputs during workflow (fullName, institutionName etc)
        context: {
            type: Object,
            default: {}
        },

        // dynamic workflow storage
        data: {
            type: Object,
            default: {}
        },

        // history tracking for back navigation
        completedRoadmapSteps: {
            type: [String],
            default: []
        },

        lastInteraction: {
            type: Date,
            default: Date.now,
            index: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('UserSession', UserSessionSchema);