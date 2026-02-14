'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getWorkspaceSettings(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return null;
            workspaceId = workspace.id;
        }

        const workspace = await prisma.workspace.findUnique({
            where: { id: workspaceId }
        });

        return workspace;
    } catch (error) {
        console.error('Failed to get workspace settings:', error);
        return null;
    }
}

export async function updateWorkspaceSettings(id: string, data: { name: string; industry?: string }) {
    try {
        const workspace = await prisma.workspace.update({
            where: { id },
            data
        });
        revalidatePath('/settings');
        return workspace;
    } catch (error) {
        console.error('Failed to update workspace settings:', error);
        throw error;
    }
}
