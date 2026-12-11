require('dotenv').config();
const mongoose = require('mongoose');
const CtaAnalytics = require('../models/CtaAnalytics');

async function run() {
    await mongoose.connect(process.env.MONGO_URI);

    const total = await CtaAnalytics.countDocuments();

    const byBank = await CtaAnalytics.aggregate([
        { $group: { _id: "$bankKey", count: { $sum: 1 } } },
        { $sort: { count: -1 } }
    ]);

    console.log("\n📊 CTA ANALYTICS REPORT");
    console.log("Total CTA clicks:", total);
    console.log("\nBy Bank:");
    byBank.forEach(b => {
        console.log(`${b._id || 'unknown'} → ${b.count}`);
    });

    process.exit();
}

run();