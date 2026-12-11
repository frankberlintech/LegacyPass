const Usage = require('../models/Usage'); // you will need this model

/**
 * LOG AI USAGE
 */
async function logUsage({
    userId,
    provider,
    tokens = 0,
    cost = 0,
    type = "LETTER"
}) {

    await Usage.create({
        userId,
        provider,
        type,
        tokens,
        cost,
        timestamp: new Date()
    });
}

module.exports = { logUsage };