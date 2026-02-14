import { prisma } from '@/lib/prisma';

export const smsService = {
    async sendSMS(to: string, message: string, workspaceId: string, contactId?: string) {
        console.log(`\n📱 [SMS SERVICE] Sending to ${to}`);
        console.log(`   Message: ${message}\n`);

        // Log to database if contactId is provided
        if (contactId && workspaceId) {
            // 1. Find or create a conversation for sms
            let conversation = await prisma.conversation.findFirst({
                where: {
                    contactId,
                    workspaceId,
                    channel: 'sms'
                }
            });

            if (!conversation) {
                conversation = await prisma.conversation.create({
                    data: {
                        contactId,
                        workspaceId,
                        channel: 'sms',
                        lastMessageAt: new Date()
                    }
                });
            }

            // 2. Create the message record
            await prisma.message.create({
                data: {
                    conversationId: conversation.id,
                    direction: 'outbound',
                    channel: 'sms',
                    content: message,
                    isAutomated: true
                }
            });

            // 3. Update conversation timestamp
            await prisma.conversation.update({
                where: { id: conversation.id },
                data: { lastMessageAt: new Date() }
            });
        }
    }
};
