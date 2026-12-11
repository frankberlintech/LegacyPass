const adminService = require("./adminService");
const adminActions = require("./adminActions");

const adminSessions = {};

// =====================================================
// HELPERS
// =====================================================
function isExpired(session) {
  return session.lastActive &&
    (Date.now() - session.lastActive > 5 * 60 * 1000);
}

function updateSession(session) {
  session.lastActive = Date.now();
}

// =====================================================
// USERS PAGINATION VIEW (FIXED UX MAPPING)
// =====================================================
async function showUsersPage(session, sender, client, page = 1) {

  const data = await adminService.getUsers(page, 5);

  session.viewing = "users_page";
  session.page = page;
  session.totalPages = data.pages;

  let output = `👥 Users (Page ${data.page}/${data.pages})\n\n`;

  data.data.forEach((u, i) => {
    output += `${i + 1}. ${u.name} - ${u.phone}\n`;
  });

  output += `\n──────────────\n`;

  // 🔥 FIX: UI now matches actual input commands
  if (page > 1) output += `PREV - Previous Page\n`;
  if (page < data.pages) output += `NEXT - Next Page\n`;

  output += `0 - Back`;

  return client.sendMessage(sender, output);
}

// =====================================================
// MAIN HANDLER
// =====================================================
async function handleAdmin(message, client, isAdmin) {

  if (!isAdmin) return;

  const sender = message.from;
  const text = message.body.trim().toUpperCase();

  // =====================================================
  // GLOBAL EXIT / BACK
  // =====================================================
  if (text === "0" || text === "/EXIT") {

    adminSessions[sender] = {
      menu: "main",
      lastActive: Date.now(),
      locked: false
    };

    return client.sendMessage(sender,
`👑 Admin Panel

1. Users
2. Payments
3. Letters
4. Stats
5. Workflow
6. Settings

Reply with a number`);
  }

  // =====================================================
  // ENTRY POINT
  // =====================================================
  if (text === "/ADMIN PANEL") {

    adminSessions[sender] = {
      menu: "main",
      lastActive: Date.now(),
      locked: false
    };

    return client.sendMessage(sender,
`👑 LegacyPass Admin Panel

1. Users
2. Payments
3. Letters
4. Stats
5. Workflow
6. Settings

Reply with a number`);
  }

  // =====================================================
  // QUICK STATS
  // =====================================================
  if (text === "/ADMIN STATS") {

    const stats = await adminService.getStats();
    const revenue = Number(stats.revenue).toLocaleString();

    return client.sendMessage(sender,
`📊 LEGACYPASS DASHBOARD

👥 Users: ${stats.users}
💳 Payments: ${stats.payments}
📄 Letters: ${stats.letters}
💰 Revenue: ₦${revenue}

──────────────
📡 Status: ONLINE`
    );
  }

  const session = adminSessions[sender];
  if (!session) return;

  // =====================================================
  // SESSION TIMEOUT
  // =====================================================
  if (isExpired(session)) {
    delete adminSessions[sender];

    return client.sendMessage(sender,
`⏳ Session expired. Please type /admin panel again`);
  }

  updateSession(session);

  // =====================================================
  // LOCK CHECK
  // =====================================================
  if (session.locked) {
    return client.sendMessage(sender,
`⏳ Processing... please wait`);
  }

  // =====================================================
  // MAIN MENU
  // =====================================================
  if (session.menu === "main") {

    if (text === "1") {
      session.menu = "users";
      session.page = 1;
      session.viewing = null;

      return client.sendMessage(sender,
`👥 Users Menu

1. View Users
2. Suspend User
3. Delete User

0 - Back`);
    }
  }

  // =====================================================
  // USERS MENU
  // =====================================================
  if (session.menu === "users") {

    // -----------------------------
    // VIEW USERS
    // -----------------------------
    if (text === "1" && !session.viewing) {
      return showUsersPage(session, sender, client, session.page || 1);
    }

    // -----------------------------
    // NEXT PAGE
    // -----------------------------
    if (text === "NEXT" && session.viewing === "users_page") {
      return showUsersPage(session, sender, client, (session.page || 1) + 1);
    }

    // -----------------------------
    // PREVIOUS PAGE
    // -----------------------------
    if (text === "PREV" && session.viewing === "users_page") {
      return showUsersPage(session, sender, client, (session.page || 1) - 1);
    }

    // -----------------------------
    // SUSPEND FLOW START
    // -----------------------------
    if (text === "2" && !session.action) {

      session.action = "suspend";

      return client.sendMessage(sender,
`⚠️ Suspend User

Send User ID`);
    }

    // -----------------------------
    // HANDLE USER ID INPUT
    // -----------------------------
    if (session.action === "suspend" && !session.awaitingConfirm) {

      session.pendingUserId = text;
      session.awaitingConfirm = true;

      return client.sendMessage(sender,
`⚠️ CONFIRM SUSPENSION

User ID: ${text}

YES - confirm
NO - cancel`);
    }

    // -----------------------------
    // CONFIRMATION FLOW
    // -----------------------------
    if (session.awaitingConfirm) {

      if (text === "YES") {

        session.locked = true;

        try {
          await adminActions.suspendUser(session.pendingUserId);
        } finally {
          session.locked = false;
        }

        delete session.action;
        delete session.awaitingConfirm;

        return client.sendMessage(sender,
`✅ User suspended successfully`);
      }

      if (text === "NO") {

        delete session.action;
        delete session.awaitingConfirm;

        return client.sendMessage(sender,
`❌ Action cancelled`);
      }
    }

    // -----------------------------
    // BACK
    // -----------------------------
    if (text === "0") {

      session.menu = "main";
      session.viewing = null;
      session.page = 1;

      return client.sendMessage(sender,
`👑 Admin Panel

1. Users
2. Payments
3. Letters
4. Stats
5. Workflow
6. Settings

Reply with a number`);
    }
  }
}

module.exports = { handleAdmin, adminSessions };