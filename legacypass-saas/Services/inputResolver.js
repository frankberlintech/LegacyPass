/**
 * Synonym map — maps natural language input to normalized menu options.
 *
 * SECURITY NOTE:
 * This map is intentionally limited to GLOBAL, CONTEXT-FREE meanings only:
 *  - Numeric words (one, two, three...) always mean the same digit everywhere.
 *  - Navigation words (back, menu, home, cancel...) always mean "0" everywhere.
 *
 * Role/institution/bank-name synonyms (e.g. "admin" -> "2", "bank" -> "1")
 * were removed because they collide across different menus. The same word
 * can map to a different, unintended option depending on which menu the
 * user is currently on (e.g. "admin" meaning "Administrator" on one screen
 * could silently select "Cooperative Society" on another).
 *
 * If you need natural-language shortcuts for a specific menu, add a
 * `synonyms: {...}` field to that WorkflowNode and resolve it inside
 * flowHandler.js using the current node's own map, NOT this global one.
 */
const synonymMap = {
    // Affirmative -> "1" removed (context-blind, collides with menu option 1
    // on screens where option 1 is not a simple "yes/continue")

    // Numeric words (safe: always mean the same digit everywhere)
    'one': '1', 'two': '2', 'three': '3',
    'four': '4', 'five': '5', 'six': '6',
    'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11',

    // Navigation (safe: always means "go back / reset")
    'back': '0', 'go back': '0', 'return': '0',
    'menu': '0', 'main menu': '0', 'home': '0',
    'exit': '0', 'cancel': '0'
};

/**
 * Resolves raw user input to a normalized menu option.
 *
 * Security: acts as a strict whitelist for the synonym map above.
 * Only mapped synonyms and 1-2 digit numeric inputs are normalized.
 * Everything else is returned lowercased/trimmed as-is for standard
 * menu matching (and will simply not match any option key, resulting
 * in "Invalid option").
 *
 * @param {string} text - Raw sanitized user input
 * @returns {string} - Normalized input
 */
function resolveInput(text) {
    if (!text || typeof text !== 'string') return '';

    const cleaned = text.toLowerCase().trim();

    // Check synonym map first
    if (Object.prototype.hasOwnProperty.call(synonymMap, cleaned)) {
        return synonymMap[cleaned];
    }

    // Allow numeric input 0-99 directly
    if (/^\d{1,2}$/.test(cleaned)) {
        return cleaned;
    }

    // Return original for anything else
    // flowHandler will handle invalid options gracefully
    return cleaned;
}

module.exports = { resolveInput };