const adminService = require("../services/adminService");

async function handleAdminCommand(message, client, role) {

  const text = message.body;

  if (text === "/admin stats") {

    const stats = await adminService.getStats();

    return client.sendMessage(message.from,
`📊 LegacyPass Stats

👥 Users: ${stats.users}
💳 Payments: ${stats.payments}
💰 Revenue: ₦${stats.revenue}
📄 Letters: ${stats.letters}`
    );
  }

  if (text === "/admin users") {
    const users = await adminService.getUsers();

    let output = "👥 Users:\n\n";

    users.forEach((u, i) => {
      output += `${i+1}. ${u.name} - ${u.phone}\n`;
    });

    return client.sendMessage(message.from, output);
  }
}

module.exports = handleAdminCommand;