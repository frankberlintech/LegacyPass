require('dotenv').config();

const mongoose = require('mongoose');
const LegalResource = require('../models/LegalResource');

/**
 * Connects to MongoDB with environment validation.
 */
async function connectDB() {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error('❌ MONGO_URI is missing in .env file');
    }

    await mongoose.connect(uri);
    console.log('🟢 MongoDB Connected');
}

/**
 * Converts a numbered string into a clean array of steps.
 * Handles messy WhatsApp formatting and duplicate numbering artifacts.
 */
function convertToArray(text) {
    if (!text || typeof text !== 'string') return [];

    return text
        .split(/\n?\d+\.\s*/g)
        .map(s => s.trim())
        .filter(Boolean)
        .map(s =>
            s
                .replace(/^(\d+\.\s*)+/, '')
                .replace(/^\-\s*/, '')
                .replace(/\.$/, '')
                .replace(/\s+/g, ' ')
                .trim()
        )
        .filter(s => s.length > 2);
}

/**
 * Migrates institution, role, and bank guides from flat string to structured arrays.
 * Idempotent — safe to run multiple times.
 */
async function migrate() {
    await connectDB();

    // Include institution, role, and bank types
    const resources = await LegalResource.find({
        type: { $in: ['institution', 'role', 'bank'] }
    });

    console.log(`📦 Found ${resources.length} resources to process`);

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (const resource of resources) {
        try {

            // Skip if already migrated
            if (Array.isArray(resource.claimProcess) &&
                resource.claimProcess.length > 0) {
                console.log(`⏭️ Skipped (already migrated): ${resource.key}`);
                skipped++;
                continue;
            }

            // Banks and institutions use tips field, roles use requirements
            const sourceText = resource.tips || resource.requirements;

            if (!sourceText) {
                console.log(`⚠️ No source text found: ${resource.key}`);
                skipped++;
                continue;
            }

            const converted = convertToArray(sourceText);

            if (!converted.length) {
                console.log(`⚠️ Could not parse: ${resource.key}`);
                failed++;
                continue;
            }

            resource.claimProcess = converted.map(step =>
                step
                    .replace(/\s+/g, ' ')
                    .replace(/\.$/, '')
                    .trim()
            );

            await resource.save();
            updated++;
            console.log(`✅ Migrated: ${resource.key} (${converted.length} steps)`);

        } catch (err) {
            failed++;
            console.error(`❌ Failed: ${resource.key}`, err.message);
        }
    }

    console.log('\n🎉 MIGRATION COMPLETE');
    console.log(`✅ Updated: ${updated}`);
    console.log(`⏭️ Skipped: ${skipped}`);
    console.log(`❌ Failed:  ${failed}`);

    process.exit(0);
}

migrate().catch(err => {
    console.error('❌ Migration crashed:', err);
    process.exit(1);
});