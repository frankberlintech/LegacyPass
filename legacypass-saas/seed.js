const { connectDB, User } = require('./db');

async function seed() {
    try {
        await connectDB();

        const phone = '2348012345678@c.us';

        const exists = await User.findOne({ phoneNumber: phone });

        if (exists) {
            console.log('User already exists');
            return process.exit();
        }

        await User.create({
            phoneNumber: phone,
            isAuthorized: true
        });

        console.log('✅ User added to database!');
        process.exit();

    } catch (err) {
        console.error('❌ Seed failed:', err);
        process.exit(1);
    }
}

seed();