'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getBookings(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        const bookings = await prisma.booking.findMany({
            where: { workspaceId },
            include: {
                contact: true,
                service: true,
                staff: true
            },
            orderBy: { scheduledAt: 'asc' }
        });

        return bookings.map(b => ({
            id: b.id,
            contactId: b.contactId,
            contactName: b.contact?.name || 'Unknown',
            service: b.service.name,
            staffName: b.staff?.name || 'Unassigned',
            scheduledAt: b.scheduledAt.toISOString(),
            status: b.status as any,
            duration: b.service.durationMin,
            price: b.service.price
        }));
    } catch (error) {
        console.error('Failed to get bookings:', error);
        return [];
    }
}

import { getSession } from '@/app/actions/auth';

export async function createBooking(data: {
    workspaceId?: string;
    contactId: string;
    serviceId: string;
    staffId?: string;
    scheduledAt: Date;
    status?: string;
}) {
    try {
        let workspaceId = data.workspaceId;
        if (!workspaceId) {
            const session = await getSession();
            if (session?.workspaceId) {
                workspaceId = session.workspaceId;
            } else {
                throw new Error('Workspace ID is required');
            }
        }

        const booking = await prisma.booking.create({
            data: {
                workspaceId: workspaceId as string,
                contactId: data.contactId,
                serviceId: data.serviceId,
                staffId: data.staffId,
                scheduledAt: data.scheduledAt,
                status: data.status || 'pending'
            }
        });
        revalidatePath('/bookings');
        return booking;
    } catch (error) {
        console.error('Failed to create booking:', error);
        throw error;
    }
}

export async function updateBookingStatus(id: string, status: string) {
    try {
        const booking = await prisma.booking.update({
            where: { id },
            data: { status }
        });
        revalidatePath('/bookings');
        return booking;
    } catch (error) {
        console.error('Failed to update booking status:', error);
        throw error;
    }
}
