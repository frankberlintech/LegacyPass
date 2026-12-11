module.exports = async (text, session, senderId) => {
    try {

        const { handleAction } = require('./actionHandler');

        // If no node, ignore
        const node = session?.data?.currentNode;
        if (!node || node.type !== 'action') return null;

        const result = await handleAction(node, session, text, async (action, session, message) => {
            // placeholder executor (safe default)
            console.log("ACTION TRIGGERED:", action);
            return null;
        });

        return result || null;

    } catch (err) {
        console.error("ACTION_HANDLER_ERROR:", err.message);
        return null;
    }
};