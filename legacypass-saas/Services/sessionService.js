const UserSession = require('../models/UserSession');

// Max number of steps kept in history (prevents unbounded array growth)
const MAX_HISTORY_LENGTH = 50;

async function getOrCreate(phoneNumber) {
    let session = await UserSession.findOne({ phoneNumber });

    if (!session) {
        session = await UserSession.create({
            phoneNumber,
            currentStage: 'idle',
            data: {},
            completedRoadmapSteps: [],
            lastInteraction: Date.now()
        });
    }

    return session;
}

async function saveSession(session) {
    if (!session) return null;
    session.lastInteraction = Date.now();
    return session.save();
}

async function resetSession(session) {
    if (!session) return null;

    await UserSession.findByIdAndUpdate(
        session._id,
        {
            $set: {
                currentStage: 'idle',
                data: {},
                completedRoadmapSteps: [],
                context: {},
                lastInteraction: Date.now()
            }
        }
    );

    session.currentStage = 'idle';
    session.data = {};
    session.completedRoadmapSteps = [];
    session.context = {};
}

/**
 * Push a step onto history.
 *
 * Uses atomic $push with $slice to cap the array length, preventing
 * unbounded growth from users repeatedly navigating back and forth.
 */
async function pushHistory(session, step) {
    if (!session) return null;

    await UserSession.findByIdAndUpdate(
        session._id,
        {
            $push: {
                completedRoadmapSteps: {
                    $each: [step],
                    $slice: -MAX_HISTORY_LENGTH
                }
            }
        }
    );

    if (!session.completedRoadmapSteps) {
        session.completedRoadmapSteps = [];
    }
    session.completedRoadmapSteps.push(step);

    if (session.completedRoadmapSteps.length > MAX_HISTORY_LENGTH) {
        session.completedRoadmapSteps =
            session.completedRoadmapSteps.slice(-MAX_HISTORY_LENGTH);
    }

    session.lastInteraction = Date.now();
}

/**
 * Pop the most recent step off history.
 *
 * Uses atomic findOneAndUpdate + $pop so concurrent requests can't
 * both read the same array and write back arrays that each dropped
 * an item, double-popping history.
 */
async function popHistory(session) {
    if (!session) return null;

    const fresh = await UserSession.findById(session._id);

    if (!fresh?.completedRoadmapSteps?.length) return null;

    const previous = fresh.completedRoadmapSteps[fresh.completedRoadmapSteps.length - 1];

    const updated = await UserSession.findOneAndUpdate(
        {
            _id: session._id,
            // Only pop if the last element still matches what we read,
            // guards against a concurrent pop already having removed it
            [`completedRoadmapSteps.${fresh.completedRoadmapSteps.length - 1}`]: previous
        },
        { $pop: { completedRoadmapSteps: 1 } },
        { new: true, returnDocument: 'after' }
    );

    if (!updated) {
        // Another request already popped this entry; re-fetch current state
        const refetched = await UserSession.findById(session._id);
        session.completedRoadmapSteps = refetched?.completedRoadmapSteps || [];
        return null;
    }

    session.completedRoadmapSteps = updated.completedRoadmapSteps;

    return previous;
}

function getCurrentStage(session) {
    return session?.currentStage || 'idle';
}

module.exports = {
    getOrCreate,
    saveSession,
    resetSession,
    pushHistory,
    popHistory,
    getCurrentStage
};