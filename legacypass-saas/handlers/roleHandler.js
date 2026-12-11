function handleRoleSelection(node, body, session) {

    // Only run on role selection nodes
    if (node.key !== 'select_role') return session;

    const roles = {
        "1": "executor",
        "2": "administrator",
        "3": "spouse"
    };

    // -------------------------
    // SAFETY: prevent overwriting role after assignment
    // -------------------------
    if (session.role) return session;

    const selectedRole = roles[body];

    if (selectedRole) {
        session.role = selectedRole;
    }

    return session;
}

module.exports = { handleRoleSelection };