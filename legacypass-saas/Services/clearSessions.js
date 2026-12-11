const mongoose = require("mongoose");
const UserSession = require("./models/UserSession");

async function clear() {
    await mongoose.connect("mongodb://127.0.0.1:27017/legacypass");

    const result = await UserSession.deleteMany({});
    console.log("🧹 Sessions cleared:", result.deletedCount);

    await mongoose.disconnect();
}

clear();