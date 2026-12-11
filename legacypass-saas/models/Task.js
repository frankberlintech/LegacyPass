const mongoose = require('mongoose');

    const TaskSchema = new mongoose.Schema({
        phoneNumber: { type: String, required: true },
        taskName: { type: String, required: true },
        isCompleted: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
    });

    module.exports = mongoose.model('Task', TaskSchema);