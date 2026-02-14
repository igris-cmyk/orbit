import { eventBus, EventType } from './event-bus';
import { emailService } from './email';
import { smsService } from './sms';
import { prisma } from '@/lib/prisma';

export class AutomationService {
    constructor() {
        this.initializeListeners();
    }

    private initializeListeners() {
        console.log('🤖 [AutomationService] Initializing listeners...');

        // 1. Handle New Bookings
        eventBus.on(EventType.BOOKING_CREATED, async (payload) => {
            const { bookingId, workspaceId, contactId, serviceName, scheduledAt } = payload;
            console.log(`🤖 [Automation] Handling BOOKING_CREATED for ${bookingId}`);

            try {
                // Fetch contact details
                const contact = await prisma.contact.findUnique({ where: { id: contactId } });
                if (!contact) return;

                const dateStr = new Date(scheduledAt).toLocaleString();

                // A. Send Confirmation Email
                if (contact.email) {
                    await emailService.sendEmail(
                        contact.email,
                        `Booking Confirmed: ${serviceName}`,
                        `Hi ${contact.name},\n\nYour appointment for ${serviceName} is confirmed for ${dateStr}.\n\nSee you then!`,
                        workspaceId,
                        contactId
                    );
                }

                // B. Send SMS Confirmation (if phone exists)
                if (contact.phone) {
                    await smsService.sendSMS(
                        contact.phone,
                        `Confirmed: ${serviceName} on ${dateStr}. Reply Cancel to reschedule.`,
                        workspaceId,
                        contactId
                    );
                }

                // C. Create System Alert
                await prisma.alert.create({
                    data: {
                        workspaceId,
                        type: 'booking',
                        severity: 'info',
                        title: 'New Booking Received',
                        description: `${contact.name} booked ${serviceName} for ${dateStr}`,
                        isRead: false
                    }
                });

                // D. Log Activity
                await prisma.activityEvent.create({
                    data: {
                        workspaceId,
                        eventType: 'booking.created',
                        description: `New booking: ${contact.name} - ${serviceName}`,
                        entityType: 'booking',
                        entityId: bookingId
                    }
                });

            } catch (error) {
                console.error('Error in automation rule:', error);
            }
        });

        // 2. Handle Low Inventory
        eventBus.on(EventType.INVENTORY_LOW, async (payload) => {
            const { itemId, workspaceId, itemName, currentStock, threshold } = payload;

            // Create Critical Alert
            await prisma.alert.create({
                data: {
                    workspaceId,
                    type: 'inventory',
                    severity: 'warning',
                    title: `Low Stock: ${itemName}`,
                    description: `Stock is at ${currentStock} (Threshold: ${threshold}). Reorder soon.`,
                    isRead: false
                }
            });
        });
    }
}

// Start the service
export const automationService = new AutomationService();
