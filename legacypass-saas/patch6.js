const { connectDB } = require('./db');
const WorkflowNode = require('./models/WorkflowNode');

async function patch() {
    await connectDB();

    // Update idle menu: option 2 now goes to check_member node
    // instead of directly to member_menu
    await WorkflowNode.findOneAndUpdate(
        { key: 'idle' },
        {
            $set: {
                'options.2': { next: 'check_member' }
            }
        }
    );

    // Add check_member action node
    await WorkflowNode.findOneAndUpdate(
        { key: 'check_member' },
        {
            $set: {
                key: 'check_member',
                prompt: '🔍 Verifying your account...',
                type: 'action',
                action: { type: 'CHECK_MEMBER' },
                next: 'member_menu',
                options: {},
                allowedRoles: [],
                validation: null,
                locked: false
            }
        },
        { upsert: true }
    );

    console.log('✅ idle and check_member nodes updated');
    process.exit();
}

patch();