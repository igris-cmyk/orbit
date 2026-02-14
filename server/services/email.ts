import { prisma } from '@/lib/prisma';

export const emailService = {
    async sendEmail(to: string, subject: string, body: string, workspaceId: string, contactId?: string) {
        console.log(`\n📧 [EMAIL SERVICE] Sending to ${to}`);
        console.log(`   Subject: ${subject}`);
        console.log(`   Body: ${body}\n`);

        // Log to database if contactId is provided
        if (contactId && workspaceId) {
            // 1. Find or create a conversation for email
            let conversation = await prisma.conversation.findFirst({
                where: {
                    contactId,
                    workspaceId,
                    channel: 'email'
                }
            });

            if (!conversation) {
                conversation = await prisma.conversation.create({
                    data: {
                        contactId,
                        workspaceId,
                        channel: 'email',
                        lastMessageAt: new Date()
                    }
                });
            }

            // 2. Create the message record
            await prisma.message.create({
                data: {
                    conversationId: conversation.id,
                    direction: 'outbound',
                    channel: 'email',
                    content: `[Subject: ${subject}] ${body}`,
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
