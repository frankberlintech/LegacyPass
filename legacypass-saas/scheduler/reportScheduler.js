const cron = require('node-cron');
const { generateReport } = require('../scripts/dailyUsageReport');

// ================================
// DAILY REPORT SCHEDULER
// ================================
function startReportScheduler() {

    // Runs every day at 00:00 (server time)
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log("📊 Running daily usage report...");

            await generateReport();

            console.log("✅ Daily usage report completed");
        } catch (err) {
            console.error("❌ Report scheduler error:", err);
        }
    });

    console.log("🟢 Report scheduler initialized");
}

module.exports = startReportScheduler;