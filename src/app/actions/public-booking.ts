'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { 
    addMinutes, 
    format, 
    parse, 
    isBefore, 
    startOfDay, 
    endOfDay, 
    isAfter,
    areIntervalsOverlapping
} from 'date-fns';
import { eventBus, EVENTS } from '@/lib/events';
import { initAutomation } from '@/services/automation';

initAutomation();

// --- Types ---
interface ServiceAvailability {
    days: number[]; // 0=Sun, 1=Mon...
    hours: { start: string; end: string }; // "09:00", "17:00"
}

// --- Public Actions ---

export async function getPublicServices(workspaceId?: string) {
    if (!workspaceId) {
        // For demo/sim, pick first workspace if not provided
        const workspace = await prisma.workspace.findFirst();
        if (!workspace) return [];
        workspaceId = workspace.id;
    }

    const services = await prisma.service.findMany({
        where: { workspaceId },
        select: {
            id: true,
            // slug: true, // Removed as it doesn't exist in schema yet
            name: true,
            description: true,
            durationMin: true,
            price: true
        }
    });

    return services;
}

export async function getServiceBySlug(slug: string) {
    return await prisma.service.findUnique({
        where: { slug },
        include: { workspace: true }
    });
}

export async function getAvailableSlots(serviceId: string, dateStr: string) {
    // 1. Get Service & Config
    const service = await prisma.service.findUnique({
        where: { id: serviceId }
    });
    if (!service) throw new Error('Service not found');

    const availability = (service.availability as unknown as ServiceAvailability) || {
        days: [1, 2, 3, 4, 5], // Default Mon-Fri
        hours: { start: '09:00', end: '17:00' }
    };

    const targetDate = new Date(dateStr);
    const dayOfWeek = targetDate.getDay();

    // 2. Check Day Availability
    if (!availability.days.includes(dayOfWeek)) {
        return [];
    }

    // 3. Generate All Possible Slots
    // Use a reference date to parse times correctly
    const referenceDate = startOfDay(targetDate);
    const startTimeOnDate = parse(availability.hours.start, 'HH:mm', referenceDate);
    const endTimeOnDate = parse(availability.hours.end, 'HH:mm', referenceDate);

    // If parsing fails or invalid range
    if (!startTimeOnDate || !endTimeOnDate || isBefore(endTimeOnDate, startTimeOnDate)) {
        return [];
    }
    
    const duration = service.durationMin + (service.bufferMin || 0);
    const slots: Date[] = [];
    
    let currentSlotStart = startTimeOnDate;
    
    // Generate slots until adding duration exceeds end time
    while (true) {
        const potentialEnd = addMinutes(currentSlotStart, service.durationMin);
        if (isAfter(potentialEnd, endTimeOnDate)) break;
        
        slots.push(currentSlotStart);
        currentSlotStart = addMinutes(currentSlotStart, duration);
    }

    // 4. Fetch Existing Bookings for that day
    const dayStart = startOfDay(targetDate);
    const dayEnd = endOfDay(targetDate);

    const existingBookings = await prisma.booking.findMany({
        where: {
            serviceId,
            scheduledAt: {
                gte: dayStart,
                lte: dayEnd
            },
            status: { not: 'cancelled' }
        },
        include: { service: true } // Need duration just in case
    });

    // 5. Filter Slots (Collision Detection)
    const availableSlotStrings = slots
        .filter(slotStart => {
            const slotEnd = addMinutes(slotStart, service.durationMin);

            // Check against every existing booking
            const hasCollision = existingBookings.some(booking => {
                const bookingStart = booking.scheduledAt;
                const bookingEnd = addMinutes(bookingStart, booking.service.durationMin); 

                return areIntervalsOverlapping(
                    { start: slotStart, end: slotEnd },
                    { start: bookingStart, end: bookingEnd }
                );
            });

            return !hasCollision;
        })
        .map(slot => format(slot, 'HH:mm')); // Return clean HH:mm strings

    return availableSlotStrings;
}

export async function createPublicBooking(data: {
    serviceId: string;
    scheduledAt: string; // ISO string
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
}) {
    // 1. Validate Service
    const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
    if (!service) throw new Error('Service not found');

    // 2. Find or Create Contact
    // Heuristic: Match by Email in the same workspace
    let contact = await prisma.contact.findFirst({
        where: {
            workspaceId: service.workspaceId,
            email: data.guestEmail
        }
    });

    if (!contact) {
        contact = await prisma.contact.create({
            data: {
                workspaceId: service.workspaceId,
                name: data.guestName,
                email: data.guestEmail,
                phone: data.guestPhone,
                source: 'public_booking'
            }
        });
    }

    // 3. Create Booking
    const booking = await prisma.booking.create({
        data: {
            workspaceId: service.workspaceId,
            serviceId: data.serviceId,
            contactId: contact.id,
            scheduledAt: new Date(data.scheduledAt),
            status: 'confirmed',
            guestName: data.guestName,
            guestEmail: data.guestEmail,
            guestPhone: data.guestPhone
        },
        include: {
            service: true,
            contact: true
        }
    });

    // 4. Create form submissions for templates linked to this service (post-booking forms)
    const serviceFormLinks = await prisma.serviceFormTemplate.findMany({
        where: { serviceId: data.serviceId },
        include: { formTemplate: true }
    });
    const dueAt = new Date(booking.scheduledAt);
    dueAt.setDate(dueAt.getDate() + 3);
    for (const link of serviceFormLinks) {
        await prisma.formSubmission.create({
            data: {
                templateId: link.formTemplateId,
                contactId: contact.id,
                bookingId: booking.id,
                status: 'pending',
                dueAt
            }
        });
    }

    // 5. Trigger Automation (confirmation email/SMS)
    eventBus.publish(EVENTS.BOOKING_CREATED, booking);

    revalidatePath('/bookings');
    revalidatePath('/dashboard');
    revalidatePath('/forms');

    return booking;
}
