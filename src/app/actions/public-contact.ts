'use server';

import { prisma } from '@/lib/prisma';
import { eventBus, EVENTS } from '@/lib/events';
import { revalidatePath } from 'next/cache';
import { initAutomation } from '@/services/automation';

initAutomation();

export async function getWorkspaceForContact(workspaceId: string) {
    const workspace = await prisma.workspace.findUnique({
        where: { id: workspaceId },
        select: { id: true, name: true, isActive: true }
    });
    return workspace;
}

export async function submitPublicContactForm(workspaceId: string, data: {
    name: string;
    email?: string;
    phone?: string;
    message: string;
}) {
    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
    if (!workspace) throw new Error('Workspace not found');

    const email = data.email?.trim() || null;
    const phone = data.phone?.trim() || null;
    if (!email && !phone) throw new Error('Please provide either email or phone.');

    // One contact per identity: match by email or phone in this workspace
    let contact = await prisma.contact.findFirst({
        where: {
            workspaceId,
            OR: [
                ...(email ? [{ email }] : []),
                ...(phone ? [{ phone }] : [])
            ].filter(Boolean)
        }
    });

    if (!contact) {
        contact = await prisma.contact.create({
            data: {
                workspaceId,
                name: data.name.trim() || 'Unknown',
                email,
                phone,
                source: 'contact_form'
            }
        });
    }

    // One conversation per contact: get or create
    let conversation = await prisma.conversation.findFirst({
        where: { workspaceId, contactId: contact.id }
    });

    if (!conversation) {
        conversation = await prisma.conversation.create({
            data: {
                workspaceId,
                contactId: contact.id,
                channel: email ? 'email' : 'sms',
                lastMessageAt: new Date()
            }
        });
    } else {
        await prisma.conversation.update({
            where: { id: conversation.id },
            data: { lastMessageAt: new Date() }
        });
    }

    // Add inbound message (customer's form submission)
    await prisma.message.create({
        data: {
            conversationId: conversation.id,
            direction: 'inbound',
            content: data.message.trim() || '(No message)',
            channel: email ? 'email' : 'sms',
            isAutomated: false
        }
    });

    eventBus.publish(EVENTS.CONTACT_CREATED, { contact, workspaceId: workspace.id });
    revalidatePath('/inbox');
    revalidatePath('/dashboard');
    return { success: true, contactId: contact.id };
}
