'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getContacts(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        return await prisma.contact.findMany({
            where: { workspaceId },
            orderBy: { name: 'asc' }
        });
    } catch (error) {
        console.error('Failed to get contacts:', error);
        return [];
    }
}

export async function createContact(data: {
    workspaceId: string;
    name: string;
    email?: string;
    phone?: string;
    source?: string;
}) {
    try {
        const contact = await prisma.contact.create({
            data: {
                workspaceId: data.workspaceId,
                name: data.name,
                email: data.email,
                phone: data.phone,
                source: data.source || 'manual'
            }
        });
        revalidatePath('/contacts');
        revalidatePath('/bookings');
        return contact;
    } catch (error) {
        console.error('Failed to create contact:', error);
        throw error;
    }
}

export async function updateContact(id: string, data: Partial<{
    name: string;
    email: string;
    phone: string;
    source: string;
}>) {
    try {
        const contact = await prisma.contact.update({
            where: { id },
            data
        });
        revalidatePath('/contacts');
        return contact;
    } catch (error) {
        console.error('Failed to update contact:', error);
        throw error;
    }
}

export async function deleteContact(id: string) {
    try {
        await prisma.contact.delete({ where: { id } });
        revalidatePath('/contacts');
    } catch (error) {
        console.error('Failed to delete contact:', error);
        throw error;
    }
}
