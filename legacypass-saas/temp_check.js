require('dotenv').config();
const mongoose = require('mongoose');
const L = require('./models/LegalResource');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const docs = await L.find({ type: 'bank' }, 'key name claimProcess');
    docs.forEach(d => {
        console.log(`${d.key} → claimProcess length: ${d.claimProcess?.length} | sample: ${d.claimProcess?.[0]?.substring(0, 50)}`);
    });
    process.exit();
});