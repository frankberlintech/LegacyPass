const WorkflowNode = require('../models/WorkflowNode');
const UserSession = require('../models/UserSession');
const audit = require('../Services/audit');
const { pushHistory, popHistory } = require('../Services/sessionService');
const ActionRegistry = require('../Services/actionRegistry');
const { sanitizeInput } = require('../Services/inputSanitizer');
const { validateSession } = require('../Services/sessionGuard');
const { resolveInput } = require('../Services/inputResolver');

module.exports = async (text, session, senderId) => {

    try {

        const sanitized = sanitizeInput(text || "");
        const input = resolveInput(sanitized);

        if (!session) {
            return { text: "⚠️ Session error. Please restart." };
        }

        await validateSession(session);

        console.log("CURRENT STAGE:", session.currentStage);

        if (!session.currentStage) {
            await updateStage(session, "idle");
        }

        const node = await WorkflowNode.findOne({
            key: session.currentStage
        });

        if (!node) {
            await audit.logAction("NODE_NOT_FOUND", {
                senderId,
                stage: session.currentStage
            });

            await updateStage(session, "idle");

            return { text: "⚠️ System reset detected. Please restart." };
        }

        session.lastActive = new Date();

        // =========================
        // BACK NAVIGATION
        // =========================
        if (input === "0") {

            const previousStage = await popHistory(session);

            if (!previousStage) {
                await updateStage(session, "idle");

                const idleNode = await WorkflowNode.findOne({ key: "idle" });

                return {
                    text: idleNode?.prompt || "👋 Welcome"
                };
            }

            await updateStage(session, previousStage);

            const prevNode = await WorkflowNode.findOne({
                key: previousStage
            });

            return {
                text: prevNode?.prompt || "↩️ Back"
            };
        }

        // =========================
        // INPUT NODE
        // =========================
        if (node.type === "input") {

            await pushHistory(session, session.currentStage);

            await UserSession.findByIdAndUpdate(session._id, {
                $set: {
                    [`context.${node.saveAs}`]: input,
                    lastInteraction: new Date()
                }
            });

            session.context = session.context || {};
            session.context[node.saveAs] = input;

            let actionResult = null;
            if (node.action) {
                actionResult = await runActionSafe(node.action, session, senderId);
            }

            const nextStage = node.next || "idle";
            await updateStage(session, nextStage);

            // If action returned text directly, surface it to the user
            // (e.g. MARK_STEP returns updated roadmap after marking)
            if (actionResult?.text) {
                return { text: actionResult.text };
            }

            const nextNode = await WorkflowNode.findOne({ key: nextStage });

            return {
                text: nextNode?.prompt || "⚠️ Next step missing"
            };
        }

        // =========================
        // MENU NODE
        // =========================
        if (node.type === "menu") {

            // Guard against prototype-chain keys (e.g. "__proto__",
            // "constructor") being used to index into node.options.
            const options = node.options || {};
            const hasOption = Object.prototype.hasOwnProperty.call(options, input);

            if (!hasOption) {
                return { text: node.prompt || "⚠️ Invalid option." };
            }

            const option = options[input];

            const next = typeof option === 'string' ? option : option.next;

            await pushHistory(session, session.currentStage);

            if (option.action) {
                await runActionSafe(option.action, session, senderId);
            }

            await updateStage(session, next || "idle");

            const nextNode = await WorkflowNode.findOne({ key: next });

            // If the destination node is an action node, run it now
            // instead of returning its static placeholder prompt.
            if (nextNode?.type === "action") {
                return await runActionNode(nextNode, session, senderId);
            }

            return {
                text: nextNode?.prompt || "⚠️ Next step missing"
            };
        }

        // =========================
        // ACTION NODE (EVENT-DRIVEN SAFE MODE)
        // =========================
        if (node.type === "action") {
            return await runActionNode(node, session, senderId);
        }

        return { text: "⚠️ Unable to process request." };

    } catch (err) {

        console.error("WORKFLOW_ERROR:", err);

        await audit.logAction("WORKFLOW_ERROR", {
            senderId,
            error: err.message
        });

        return { text: "⚠️ System error occurred." };
    }
};

// ================================
async function runActionNode(node, session, senderId) {

    const actionResult = await runActionSafe(node.action, session, senderId);

    console.log("🚫 ACTION EXECUTED (EVENT-DRIVEN MODE - NO AUTO FLOW)");

    // 🔥 CRITICAL: HARD STOP FOR PAYMENT FLOW
    if (node.key === "process_payment") {
        return {
            text: "⏳ Processing payment...\n\nPlease complete payment using the link sent to you."
        };
    }

    // =========================
    // SURFACE GENERATED LETTER (if this action produced one)
    // =========================
    if (node.action?.type === "GENERATE_LETTER") {

        const nextStage = node.next || "idle";
        await updateStage(session, nextStage);

        if (!actionResult || actionResult.success !== true) {
            return {
                text: "⚠️ Sorry, we couldn't generate your letter right now. Please try again later or contact support."
            };
        }

        const aiResult = actionResult.letter;

        if (!aiResult || aiResult.success !== true || !aiResult.output) {
            const reason = aiResult?.message || "Unknown error";
            return {
                text: `⚠️ Sorry, we couldn't generate your letter right now.\n\n${reason}`
            };
        }

        const nextNode = await WorkflowNode.findOne({ key: nextStage });

        return {
            text: `📄 Your Claim Letter:\n\n${aiResult.output}\n\n— — —\n\n${nextNode?.prompt || ""}`.trim()
        };
    }

    // =========================
    // SURFACE ANY ACTION THAT RETURNS TEXT DIRECTLY
    // (e.g. GET_ROADMAP, SHOW_MARK_STEPS, GET_ROADMAP, future display-type actions)
    // =========================
    const nextStage = node.next || "idle";
    await updateStage(session, nextStage);

    if (actionResult?.text) {
        return { text: actionResult.text };
    }

    const nextNode = await WorkflowNode.findOne({ key: nextStage });

    return {
        text: nextNode?.prompt || "⚠️ Next step missing"
    };
}

// ================================
async function updateStage(session, newStage) {

    const result = await UserSession.findByIdAndUpdate(
        session._id,
        {
            $set: {
                currentStage: newStage,
                lastInteraction: new Date()
            }
        },
        { new: true, returnDocument: "after" }
    );

    session.currentStage = result.currentStage;

    console.log(`✅ STAGE → ${result.currentStage}`);
}

// ================================
async function runActionSafe(action, session, senderId) {

    try {
        if (!action) return null;

        console.log("🚀 ACTION:", action.type);

        const result = await ActionRegistry.run(action.type, {
            session,
            action,
            senderId
        });

        await audit.logAction("ACTION_EXECUTED", {
            senderId,
            type: action.type
        });

        return result;

    } catch (err) {

        console.error("ACTION_ERROR:", err);

        await audit.logAction("ACTION_ERROR", {
            senderId,
            error: err.message
        });

        return null;
    }
}