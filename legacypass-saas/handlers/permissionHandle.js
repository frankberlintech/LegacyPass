function checkPermission(node, session) {

    // -------------------------
    // NO RESTRICTIONS → ALLOW
    // -------------------------
    if (!node.permissions) {
        return { allowed: true };
    }

    const role = session.role;

    // Normalize permissions to array (defensive coding)
    const allowedRoles = Array.isArray(node.permissions)
        ? node.permissions
        : [node.permissions];

    // -------------------------
    // NO ROLE ASSIGNED
    // -------------------------
    if (!role) {
        return {
            allowed: false,
            reason: "❌ No role assigned"
        };
    }

    // -------------------------
    // CHECK ACCESS
    // -------------------------
    const isAllowed = allowedRoles.includes(role);

    if (!isAllowed) {
        return {
            allowed: false,
            reason: "❌ You don't have permission to perform this action"
        };
    }

    return { allowed: true };
}

module.exports = { checkPermission };