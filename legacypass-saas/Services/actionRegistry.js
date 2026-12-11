class ActionRegistry {
    constructor() {
        this.actions = new Map();
    }

    register(type, handler) {
        this.actions.set(type, handler);
    }

    get(type) {
        return this.actions.get(type);
    }

    async run(type, payload) {
        const action = this.actions.get(type);

        if (!action) {
            console.warn(`⚠️ No handler registered for action: ${type}`);
            return null;
        }

        try {
            console.log(`🚀 EXECUTING ACTION: ${type}`);
            console.log(`📦 PAYLOAD:`, {
                sessionId: payload?.session?._id,
                phoneNumber: payload?.session?.phoneNumber,
                actionType: type
            });

            const result = await action(payload);

            console.log(`✅ ACTION COMPLETED: ${type}`);

            return result;

        } catch (err) {

            console.error(`❌ ACTION FAILED [${type}]`);
            console.error(err.message);
            console.error(err.stack);

            throw err;
        }
    }
}

module.exports = new ActionRegistry();