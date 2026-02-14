
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { eventBus, EVENTS } from '@/lib/events';
import { initAutomation } from '@/services/automation';

// Initialize automation (idempotent-ish, or should be called at app startup)
// In Serverless/Next.js routes, we might init per request or check a global flag.
initAutomation();

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            workspaceId,
            serviceId,
            scheduledAt,
            contactName,
            contactEmail,
            contactPhone
        } = body;

        // Basic validation
        if (!workspaceId || !serviceId || !scheduledAt || !contactName || !contactEmail) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Find or create contact
        let contact = await prisma.contact.findFirst({
            where: {
                workspaceId,
                email: contactEmail
            }
        });

        if (!contact) {
            contact = await prisma.contact.create({
                data: {
                    workspaceId,
                    name: contactName,
                    email: contactEmail,
                    phone: contactPhone,
                    source: 'website'
                }
            });
        }

        // Create booking
        const booking = await prisma.booking.create({
            data: {
                workspaceId,
                serviceId,
                contactId: contact.id,
                scheduledAt: new Date(scheduledAt),
                status: 'pending'
            }
        });

        // Trigger Automation
        const fullBooking = await prisma.booking.findUnique({
            where: { id: booking.id },
            include: { contact: true, service: true }
        });

        if (fullBooking) {
            // Fire and forget (don't await to keep response fast)
            eventBus.publish(EVENTS.BOOKING_CREATED, fullBooking).catch(err => console.error(err));
        }

        return NextResponse.json(booking);
    } catch (error) {
        console.error('Error creating booking:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
