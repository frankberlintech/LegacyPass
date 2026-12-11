const mongoose = require('mongoose');

const WorkflowNodeSchema = new mongoose.Schema({
    key: { type: String, unique: true, required: true },

    prompt: { type: String, required: true },

    type: {
        type: String,
        enum: ['menu', 'input', 'action'],
        required: true
    },

    // MENU NAVIGATION
    options: { type: Object, default: {} },

    // LINEAR FLOW
    next: { type: String },

    // DATA STORAGE
    saveAs: { type: String },

    // SIDE EFFECT ACTIONS
    action: { type: Object },

    // UX HELP TEXT
    tip: { type: String },

    // ROLE CONTROL (FUTURE SAFE)
    allowedRoles: {
        type: [String],
        default: []
    },

    // INPUT VALIDATION
    validation: {
        type: Object,
        default: null
    },

    // LOCKED NODE (no back/skip)
    locked: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('WorkflowNode', WorkflowNodeSchema, 'workflownodes');