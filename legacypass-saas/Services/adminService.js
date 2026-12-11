const User = require("../models/User");
const Payment = require("../models/Payment");
const Letter = require("../models/Letter");

// ------------------------------
// ADMIN SERVICE (CORE LAYER)
// Used by WhatsApp + Web Dashboard
// ------------------------------

const adminService = {

  // 📊 DASHBOARD STATS
  getStats: async () => {
    const users = await User.countDocuments();
    const payments = await Payment.countDocuments();
    const letters = await Letter.countDocuments();

    const revenueAgg = await Payment.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const revenue = revenueAgg[0]?.total || 0;

    return {
      users,
      payments,
      letters,
      revenue
    };
  },

  // 👥 USERS (PAGINATED)
  getUsers: async (page = 1, limit = 5) => {
    const skip = (page - 1) * limit;

    const users = await User.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments();

    return {
      data: users,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  },

  // 💳 PAYMENTS (PAGINATED + FILTER READY)
  getPayments: async (page = 1, limit = 5, status = null) => {
    const skip = (page - 1) * limit;

    const query = status ? { status } : {};

    const payments = await Payment.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Payment.countDocuments(query);

    return {
      data: payments,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  },

  // 📄 LETTERS (PAGINATED)
  getLetters: async (page = 1, limit = 5, status = null) => {
    const skip = (page - 1) * limit;

    const query = status ? { status } : {};

    const letters = await Letter.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Letter.countDocuments(query);

    return {
      data: letters,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  }

};

module.exports = adminService;