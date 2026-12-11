class EventBus {
    constructor() {
        this.listeners = new Map();
    }

    on(event, handler) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(handler);
    }

    emit(event, data) {
        const handlers = this.listeners.get(event) || [];

        for (const handler of handlers) {
            handler(data).catch(err => {
                console.error(`EventBus error on ${event}:`, err);
            });
        }
    }
}

module.exports = new EventBus();