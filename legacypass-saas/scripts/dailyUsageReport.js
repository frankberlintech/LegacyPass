const fs = require("fs");
const path = require("path");
const usageService = require("../services/usageService");

// ================================
// DAILY ANALYTICS REPORT
// ================================
async function generateReport() {

    const allUsers = await usageService.getAllUsers();

    const report = {
        date: new Date().toISOString(),
        totalUsers: allUsers.length,
        totalRequests: 0,
        totalCost: 0,
        providers: {
            grok: 0,
            gemini: 0
        }
    };

    for (const user of allUsers) {
        report.totalRequests += user.totalRequests || 0;
        report.totalCost += user.totalCost || 0;

        if (user.lastProvider) {
            report.providers[user.lastProvider] =
                (report.providers[user.lastProvider] || 0) + 1;
        }
    }

    const filePath = path.join(__dirname, "../../logs/usage-report.json");

    fs.writeFileSync(filePath, JSON.stringify(report, null, 2));

    console.log("📊 Daily usage report generated:", filePath);
}

module.exports = { generateReport };