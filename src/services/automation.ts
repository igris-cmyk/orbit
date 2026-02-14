import { eventBus, EVENTS } from '@/lib/events';
import { EmailService } from './email-service';
import { SmsService } from './sms-service';

// Initialize automation handlers
export function initAutomation() {
    console.log('[AUTOMATION] Initializing listeners...');

    // Rule: When Booking Created -> Send Confirmation Email & SMS
    eventBus.subscribe(EVENTS.BOOKING_CREATED, async (booking: any) => {
        console.log(`[AUTOMATION] Processing BOOKING_CREATED for ${booking.id}`);

        // 1. Send Email to Customer
        await EmailService.send(
            booking.contact.email,
            'Booking Confirmed',
            `Hi ${booking.contact.name}, your ${booking.service.name} is confirmed for ${new Date(booking.scheduledAt).toLocaleString()}.`
        );

        // 2. Send SMS to Customer (if phone exists)
        if (booking.contact.phone) {
            await SmsService.send(
                booking.contact.phone,
                `Orbit: Booking confirmed for ${new Date(booking.scheduledAt).toLocaleTimeString()}.`
            );
        }

        // 3. Notify Staff (Owner for now)
        // In a real app we'd look up the staff member's email
        await EmailService.send(
            'owner@orbit-demo.com',
            'New Booking Received',
            `New booking from ${booking.contact.name} for ${booking.service.name}.`
        );
    });

    // Rule: Low Inventory -> Alert Owner
    eventBus.subscribe(EVENTS.INVENTORY_LOW, async (item: any) => {
        console.log(`[AUTOMATION] Processing INVENTORY_LOW for ${item.name}`);
        await EmailService.send(
            'owner@orbit-demo.com',
            'Low Stock Alert',
            `URGENT: ${item.name} is below threshold. Current: ${item.currentStock}.`
        );
    });
}
