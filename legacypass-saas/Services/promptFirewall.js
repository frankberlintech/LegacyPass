/**
 * LegacyPass - Prompt Injection Firewall
 * Multi-layer defense: Regex + normalization + pattern matching + logging support
 */

// ================================
// NORMALIZER
// ================================
function normalize(text) {
    return (text || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .replace(/[^a-z0-9\s]/gi, "")
        .trim();
}

// ================================
// ATTACK PATTERNS (REGEX LAYER)
// ================================
const patterns = [
    /ignore\s+previous\s+instructions/i,
    /disregard.*system.*prompt/i,
    /reveal.*system.*prompt/i,
    /act.*as/i,
    /jailbreak/i,
    /developer.*mode/i,
    /you.*are.*now/i,
    /pretend.*you.*are/i,
    /system\s*prompt/i
];

// ================================
// NORMALIZED SIGNATURES
// ================================
const normalizedPatterns = [
    "ignore previous instructions",
    "disregard system prompt",
    "reveal system prompt",
    "jailbreak",
    "developer mode",
    "system prompt",
    "act as"
];

// ================================
// CORE DETECTION ENGINE
// ================================
function detectInjection(text) {

    const raw = text || "";
    const clean = normalize(raw);

    // 1. Regex detection (raw input)
    const regexMatch = patterns.some((pattern) => pattern.test(raw));

    // 2. Normalized detection (anti obfuscation)
    const normalizedMatch = normalizedPatterns.some((pattern) =>
        clean.includes(pattern)
    );

    return regexMatch || normalizedMatch;
}

// ================================
// OPTIONAL LOGGING HOOK
// ================================
async function logInjectionAttempt(userId, text, audit) {
    try {
        if (!audit || !audit.logAction) return;

        await audit.logAction("INJECTION_ATTEMPT", userId, {
            preview: (text || "").slice(0, 200),
            timestamp: new Date()
        });
    } catch (err) {
        console.error("Firewall log failed:", err.message);
    }
}

// ================================
// EXPORTS
// ================================
module.exports = {
    detectInjection,
    logInjectionAttempt
};