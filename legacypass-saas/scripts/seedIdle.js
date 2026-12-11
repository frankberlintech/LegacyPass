require('dotenv').config();
const mongoose = require('mongoose');
const WorkflowNode = require('../models/WorkflowNode');

async function seed() {
 await mongoose.connect(process.env.MONGO_URI);
    
    await WorkflowNode.findOneAndUpdate(
        { key: 'idle' },
        {
            key: 'idle',
            type: 'menu',
            prompt: '👋 Welcome to LegacyPass\n\nHow can we help you today?\n\n1. Start a claim\n2. Check status\n3. Help',
            options: {
                '1': { next: 'start_claim' },
                '2': { next: 'check_status' },
                '3': { next: 'help' }
            }
        },
        { upsert: true, new: true }
    );

    console.log('✅ Idle node seeded');
    process.exit(0);
}

seed();