require('dotenv').config();
const mongoose = require('mongoose');
const LegalResource = require('../models/LegalResource');

async function run() {
    await mongoose.connect(process.env.MONGO_URI);

    const data = await LegalResource.find({ type: 'institution' });

    console.log(JSON.stringify(data, null, 2));

    process.exit();
}

run();