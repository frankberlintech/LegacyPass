function handleInput(node, message, session) {

    if (node.type !== 'input') return session;

    session.data = session.data || {};

    const value = typeof message.body === "string"
        ? message.body
        : "";

    if (node.saveAs) {
        session.data[node.saveAs] = value;
    }

    return session;
}

module.exports = { handleInput };