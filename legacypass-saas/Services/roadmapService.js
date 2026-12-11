const UserSession = require('../models/UserSession');

// ================================
// STEP DEFINITIONS PER ROLE
// ================================
const ROADMAP_STEPS = {

    executor: [
        {
            id: 'role_confirmed',
            number: 1,
            label: 'Confirm Role as Executor',
            detail: 'You have confirmed you are named as Executor in the Will.'
        },
        {
            id: 'probate_applied',
            number: 2,
            label: 'Apply for Grant of Probate',
            detail: 'Submit an application to the Probate Registry with the original Will and death certificate.'
        },
        {
            id: 'probate_obtained',
            number: 3,
            label: 'Obtain Grant of Probate',
            detail: 'Collect the sealed Grant of Probate from the Probate Registry.'
        },
        {
            id: 'letter_generated',
            number: 4,
            label: 'Generate & Send Claim Letter',
            detail: 'A formal claim letter has been generated and should be submitted to {institutionName}.'
        },
        {
            id: 'documents_submitted',
            number: 5,
            label: 'Submit Required Documents',
            detail: 'Submit all required documents (Grant of Probate, Death Certificate, ID) to {institutionName}.'
        },
        {
            id: 'response_received',
            number: 6,
            label: 'Receive Institution Response',
            detail: 'Await and receive the official response or fund release from {institutionName}.'
        },
        {
            id: 'estate_distributed',
            number: 7,
            label: 'Distribute Estate per Will',
            detail: 'Distribute the estate assets to beneficiaries as specified in the Will.'
        }
    ],

    administrator: [
        {
            id: 'role_confirmed',
            number: 1,
            label: 'Confirm Role as Administrator',
            detail: 'You have confirmed there is no Will and you are applying to administer the estate.'
        },
        {
            id: 'loa_applied',
            number: 2,
            label: 'Apply for Letters of Administration',
            detail: 'Submit an application to the Probate Registry for Letters of Administration.'
        },
        {
            id: 'loa_obtained',
            number: 3,
            label: 'Obtain Letters of Administration',
            detail: 'Collect the sealed Letters of Administration from the Probate Registry.'
        },
        {
            id: 'letter_generated',
            number: 4,
            label: 'Generate & Send Claim Letter',
            detail: 'A formal claim letter has been generated and should be submitted to {institutionName}.'
        },
        {
            id: 'documents_submitted',
            number: 5,
            label: 'Submit Required Documents',
            detail: 'Submit all required documents (Letters of Administration, Death Certificate, ID) to {institutionName}.'
        },
        {
            id: 'response_received',
            number: 6,
            label: 'Receive Institution Response',
            detail: 'Await and receive the official response or fund release from {institutionName}.'
        },
        {
            id: 'estate_distributed',
            number: 7,
            label: 'Distribute Estate per Intestacy Rules',
            detail: 'Distribute the estate assets according to Nigerian intestacy law.'
        }
    ],

    spouse: [
        {
            id: 'role_confirmed',
            number: 1,
            label: 'Confirm Relationship as Spouse / Next of Kin',
            detail: 'You have confirmed your relationship to the deceased.'
        },
        {
            id: 'nomination_checked',
            number: 2,
            label: 'Check Nomination / Beneficiary Status',
            detail: 'Confirm whether you are named as next-of-kin or beneficiary with {institutionName}.'
        },
        {
            id: 'letter_generated',
            number: 3,
            label: 'Generate & Send Claim Letter',
            detail: 'A formal claim letter has been generated and should be submitted to {institutionName}.'
        },
        {
            id: 'documents_submitted',
            number: 4,
            label: 'Submit Required Documents',
            detail: 'Submit all required documents (Death Certificate, proof of relationship, ID) to {institutionName}.'
        },
        {
            id: 'response_received',
            number: 5,
            label: 'Receive Institution Response',
            detail: 'Await and receive the official response or fund release from {institutionName}.'
        }
    ]
};

// ================================
// GET STEPS FOR SESSION'S ROLE
// ================================
function getSteps(session) {
    const role = session.context?.selectedRole || null;

    if (!role || !ROADMAP_STEPS[role]) {
        return null;
    }

    return ROADMAP_STEPS[role];
}

// ================================
// MARK A STEP AS COMPLETE
// ================================
async function markStep(session, stepId) {
    if (!session) return;

    session.context = session.context || {};

    const progress = session.context.roadmapProgress || [];

    // Avoid duplicates
    if (progress.includes(stepId)) return;

    progress.push(stepId);
    session.context.roadmapProgress = progress;

    await UserSession.findByIdAndUpdate(session._id, {
        $addToSet: { 'context.roadmapProgress': stepId }
    });

    console.log(`✅ ROADMAP: Step marked — ${stepId}`);
}

// ================================
// BUILD DISPLAY TEXT FOR USER
// ================================
function getRoadmapDisplay(session) {
    const steps = getSteps(session);

    if (!steps) {
        return (
            "🗺️ *Your Probate Journey Tracker*\n\n" +
            "⚠️ No role selected yet.\n\n" +
            "Please start a claim first so we can track your progress.\n\n" +
            "0. Back"
        );
    }

    const progress = session.context?.roadmapProgress || [];
    const institution = session.context?.institutionName || "the institution";
    const role = session.context?.selectedRole;

    const roleLabel = {
        executor: "Executor",
        administrator: "Administrator",
        spouse: "Spouse / Next of Kin"
    }[role] || role;

    let msg = `🗺️ *Your Probate Journey Tracker*\n`;
    msg += `👤 Role: ${roleLabel}\n`;

    if (session.context?.institutionName) {
        msg += `🏦 Institution: ${institution}\n`;
    }

    msg += `\n`;

    const completedCount = steps.filter(s => progress.includes(s.id)).length;
    msg += `Progress: ${completedCount}/${steps.length} steps completed\n\n`;

    steps.forEach(step => {
        const isDone = progress.includes(step.id);
        const label = step.label.replace("{institutionName}", institution);
        msg += `${isDone ? "✅" : "⬜"} Step ${step.number}: ${label}\n`;
    });

    // Show mark step option only if there are incomplete steps
    const hasIncomplete = steps.some(s => !progress.includes(s.id));

    if (hasIncomplete) {
        msg += `\n1. Mark a step as complete\n0. Back`;
    } else {
        msg += `\n🎉 All steps completed!\n\n0. Back`;
    }

    return msg;
}

// ================================
// GET ROADMAP STATUS (used by roadmapHandler)
// ================================
async function getRoadmapStatus(session) {
    try {
        const text = getRoadmapDisplay(session);
        return { success: true, text };
    } catch (err) {
        console.error("getRoadmapStatus error:", err);
        return { success: false };
    }
}

module.exports = {
    getSteps,
    markStep,
    getRoadmapDisplay,
    getRoadmapStatus
};