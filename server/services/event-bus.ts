import { EventEmitter } from 'events';

// Define supported event types
export enum EventType {
    BOOKING_CREATED = 'booking.created',
    BOOKING_CANCELLED = 'booking.cancelled',
    FORM_SUBMITTED = 'form.submitted',
    INVENTORY_LOW = 'inventory.low',
    CONTACT_CREATED = 'contact.created',
    MESSAGE_RECEIVED = 'message.received'
}

// Define payload interfaces
export interface BookingCreatedPayload {
    bookingId: string;
    workspaceId: string;
    contactId: string;
    serviceName: string;
    scheduledAt: Date;
}

export interface InventoryLowPayload {
    itemId: string;
    workspaceId: string;
    itemName: string;
    currentStock: number;
    threshold: number;
}

export interface ContactCreatedPayload {
    contactId: string;
    workspaceId: string;
    name: string;
    email?: string;
    phone?: string;
}

// Event Bus Class
class EventBus extends EventEmitter {
    constructor() {
        super();
        this.setMaxListeners(20);
    }

    publish(event: EventType, payload: any) {
        console.log(`[EventBus] Publishing: ${event}`, payload);
        this.emit(event, payload);
    }

    subscribe(event: EventType, callback: (payload: any) => void) {
        this.on(event, callback);
    }
}

// Export singleton instance
export const eventBus = new EventBus();
