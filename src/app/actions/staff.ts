'use server';

import { prisma } from '@/lib/prisma';

export async function getStaff(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        const staff = await prisma.staffMember.findMany({
            where: { workspaceId },
            include: {
                user: true
            }
        });

        return staff.map(s => ({
            id: s.id,
            name: s.user.name || 'Unknown Staff',
            role: s.role || s.user.role || 'Staff',
            status: 'active',
            avatar: s.user.avatarUrl,
            email: s.user.email,
            services: [] // Schema doesn't have a direct relation for services per staff yet
        }));
    } catch (error) {
        console.error('Failed to get staff:', error);
        return [];
    }
}
