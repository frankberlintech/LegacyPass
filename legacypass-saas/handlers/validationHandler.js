function validateInput(node, message, session) {

    // Only run on input nodes
    if (node.type !== 'input') return session;

    // -------------------------
    // SAFE INPUT HANDLING
    // -------------------------
    const rawValue = message.body;
    const value = typeof rawValue === "string" ? rawValue.trim() : "";

    if (!node.validation) return session;

    // Allow single rule or multiple rules
    let rules = node.validation;

    if (!Array.isArray(rules)) {
        rules = [rules];
    }

    let isValid = true;

    // -------------------------
    // RULE CHECKER LOOP
    // -------------------------
    for (const rule of rules) {

        // REQUIRED FIELD
        if (rule === "required") {
            isValid = value.length > 0;
        }

        // PHONE VALIDATION
        else if (rule === "phone_number") {
            const regex = /^\+?[0-9]{10,15}$/;
            isValid = regex.test(value);
        }

        // EMAIL VALIDATION
        else if (rule === "email") {
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = regex.test(value);
        }

        // MIN LENGTH
        else if (typeof rule === "object" && rule.minLength) {
            isValid = value.length >= rule.minLength;
        }

        // MAX LENGTH
        else if (typeof rule === "object" && rule.maxLength) {
            isValid = value.length <= rule.maxLength;
        }

        // NUMERIC CHECK
        else if (rule === "numeric") {
            isValid = /^[0-9]+$/.test(value);
        }

        // IF ANY RULE FAILS → STOP EARLY
        if (!isValid) break;
    }

    // -------------------------
    // BLOCK FLOW ON FAILURE
    // -------------------------
    if (!isValid) {
        session.validationError =
            `❌ Invalid input for ${node.saveAs || "field"}`;
        session.blockNext = true;
        return session;
    }

    // -------------------------
    // CLEAR STATE ON SUCCESS
    // -------------------------
    session.validationError = null;
    session.blockNext = false;

    return session;
}

module.exports = { validateInput };