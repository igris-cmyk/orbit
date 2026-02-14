'use server';

import { prisma } from '@/lib/prisma';

export async function getFormTemplates(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        const templates = await prisma.formTemplate.findMany({
            where: { workspaceId },
            include: {
                _count: {
                    select: { submissions: true }
                },
                submissions: {
                    orderBy: { submittedAt: 'desc' },
                    take: 1
                }
            }
        });

        return templates.map(t => ({
            id: t.id,
            name: t.name,
            type: 'Form', // Default type since schema doesn't have it
            submissions: t._count.submissions,
            lastUsed: t.submissions[0]?.submittedAt?.toISOString() || new Date().toISOString(),
            status: 'active'
        }));
    } catch (error) {
        console.error('Failed to get form templates:', error);
        return [];
    }
}

export async function getFormSubmissions(templateId: string) {
    try {
        const submissions = await prisma.formSubmission.findMany({
            where: { templateId },
            include: {
                contact: true
            },
            orderBy: { submittedAt: 'desc' }
        });

        return submissions.map(s => ({
            id: s.id,
            contactName: s.contact.name,
            submittedAt: s.submittedAt?.toISOString() || s.dueAt?.toISOString(),
            data: s.dataJson
        }));
    } catch (error) {
        console.error('Failed to get form submissions:', error);
        return [];
    }
}
