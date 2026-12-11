const THREAT_PATTERNS = [
    { name: 'prototype_pollution', regex: /(__proto__|constructor|prototype)/i },
    { name: 'nosql_injection', regex: /(\$where|\$gt|\$ne|\$regex|\$or|\$and|\$in)/i },
    { name: 'script_injection', regex: /(<script|javascript:|onclick=|onerror=)/i },
    { name: 'path_traversal', regex: /(\.\.\/|\.\.\\)/i },
    { name: 'command_injection', regex: /(;|\||&&|\$\(|`)/i }
];

/**
 * Detects threat patterns in sanitized input.
 * Returns array of matched pattern names, or empty array if clean.
 */
function detectThreats(input) {
    if (!input || typeof input !== 'string') return [];

    return THREAT_PATTERNS
        .filter(p => p.regex.test(input))
        .map(p => p.name);
}

module.exports = { detectThreats };