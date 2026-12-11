const Job = require("../models/Job");

// Create a new job
async function createJob(type, payload) {
    return await Job.create({
        type,
        payload,
        status: "pending",
        runAt: new Date()
    });
}

module.exports = { createJob };