'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getConversations(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        const conversations = await prisma.conversation.findMany({
            where: { workspaceId },
            include: {
                contact: true,
                messages: {
                    orderBy: { sentAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { lastMessageAt: 'desc' }
        });

        return conversations.map(c => ({
            id: c.id,
            contactId: c.contactId,
            contactName: c.contact.name,
            contactEmail: c.contact.email,
            channel: c.channel,
            lastMessage: c.messages[0]?.content || 'No messages',
            lastMessageAt: c.lastMessageAt?.toISOString() || c.contact.createdAt.toISOString(),
            unread: false, // In a real app, this would be calculated
        }));
    } catch (error) {
        console.error('Failed to get conversations:', error);
        return [];
    }
}

export async function getMessages(conversationId: string) {
    try {
        const messages = await prisma.message.findMany({
            where: { conversationId },
            orderBy: { sentAt: 'asc' }
        });

        return messages.map(m => ({
            id: m.id,
            conversationId: m.conversationId,
            direction: m.direction,
            content: m.content,
            channel: m.channel,
            sentAt: m.sentAt.toISOString(),
            isAutomated: m.isAutomated
        }));
    } catch (error) {
        console.error('Failed to get messages:', error);
        return [];
    }
}

export async function sendMessage(conversationId: string, content: string, direction: 'inbound' | 'outbound' = 'outbound') {
    try {
        const message = await prisma.message.create({
            data: {
                conversationId,
                content,
                direction,
                sentAt: new Date(),
                isAutomated: false
            }
        });

        // Update lastMessageAt on conversation
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: new Date() }
        });

        revalidatePath('/inbox');
        return message;
    } catch (error) {
        console.error('Failed to send message:', error);
        throw error;
    }
}
