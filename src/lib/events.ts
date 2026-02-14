
type EventHandler<T = any> = (payload: T) => Promise<void> | void;

class EventBus {
    private handlers: Map<string, EventHandler[]> = new Map();

    subscribe<T>(event: string, handler: EventHandler<T>) {
        if (!this.handlers.has(event)) {
            this.handlers.set(event, []);
        }
        this.handlers.get(event)?.push(handler);
    }

    async publish<T>(event: string, payload: T) {
        const handlers = this.handlers.get(event);
        if (!handlers) return;

        // Execute all handlers (in parallel or sequence - parallel for now)
        await Promise.all(handlers.map(handler => {
            try {
                return handler(payload);
            } catch (error) {
                console.error(`Error handling event ${event}:`, error);
            }
        }));
    }
}

export const eventBus = new EventBus();

// Event Constants
export const EVENTS = {
    BOOKING_CREATED: 'booking.created',
    BOOKING_REMINDER: 'booking.reminder',
    FORM_SUBMITTED: 'form.submitted',
    INVENTORY_LOW: 'inventory.low',
    CONTACT_CREATED: 'contact.created'
};
