const { detectThreats } = require('./threatDetector');

/**
 * Sanitizes input — returns plain string.
 * Maintains backward compatibility across all callers.
 */
function sanitizeInput(text) {
    if (!text) return "";

    return String(text)
        .replace(/<[^>]*>?/gm, "")
        .replace(/[`$;]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 500);
}

/**
 * Sanitizes input AND detects threats.
 * Used only in workflowHandler where threat tracking is needed.
 * Returns { sanitized, threats }
 */
function detectAndSanitize(text) {
    if (!text) return { sanitized: "", threats: [] };

    const raw = String(text);
    const threats = detectThreats(raw);
    const sanitized = sanitizeInput(raw);

    return { sanitized, threats };
}

module.exports = { sanitizeInput, detectAndSanitize };