const mongoose = require('mongoose');
require('dotenv').config();

/**
 * =========================
 * DATABASE CONNECTION
 * =========================
 */
const connectDB = async () => {
    try {
        const dbUri = process.env.MONGO_URI;

        if (!dbUri) {
            throw new Error('❌ MONGO_URI is missing in .env file');
        }

        console.log('🔄 Connecting to MongoDB...');

        await mongoose.connect(dbUri, {
            serverSelectionTimeoutMS: 5000
        });

        console.log('🟢 MongoDB Connected Successfully');

    } catch (err) {
        console.error('🔴 MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

module.exports = { connectDB };