const UserSession = require('../../models/UserSession');

module.exports = async ({ session }) => {
    session.context = session.context || {};
    session.context.registered = true;

    // Persist registration flag to Mongo so it survives
    // future requests' fresh session fetches
    await UserSession.findByIdAndUpdate(session._id, {
        $set: { 'context.registered': true }
    });

    console.log(`✅ REGISTER_USER: ${session.phoneNumber} registered`);
};