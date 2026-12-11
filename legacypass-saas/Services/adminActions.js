const User = require("../models/User");

// ------------------------------
// ADMIN ACTIONS (WRITE OPERATIONS)
// Used by WhatsApp + Web Admin
// ------------------------------

const adminActions = {

  // 🚫 Suspend user (soft action)
  suspendUser: async (userId, reason = "No reason provided") => {
    return await User.findByIdAndUpdate(
      userId,
      {
        status: "suspended",
        suspensionReason: reason,
        suspendedAt: new Date()
      },
      { new: true }
    );
  },

  // ✅ Reactivate user
  activateUser: async (userId) => {
    return await User.findByIdAndUpdate(
      userId,
      {
        status: "active",
        suspensionReason: null,
        suspendedAt: null
      },
      { new: true }
    );
  },

  // 🗑️ Delete user (DANGEROUS - should always require confirmation)
  deleteUser: async (userId) => {
    return await User.findByIdAndDelete(userId);
  }

};

module.exports = adminActions;