'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/app/actions/auth';
import { revalidatePath } from 'next/cache';

export async function getAlerts() {
    const session = await getSession();
    if (!session || !session.workspaceId) return [];

    return await prisma.alert.findMany({
        where: {
            workspaceId: session.workspaceId,
        },
        orderBy: {
            createdAt: 'desc',
        },
    });
}

export async function createAlert(data: {
    type: string;
    severity: string;
    title: string;
    description?: string;
    actionLabel?: string;
}) {
    const session = await getSession();
    if (!session || !session.workspaceId) return;

    await prisma.alert.create({
        data: {
            workspaceId: session.workspaceId,
            ...data
        },
    });
    revalidatePath('/alerts');
}

export async function markAlertAsRead(alertId: string) {
    await prisma.alert.update({
        where: { id: alertId },
        data: { isRead: true },
    });
    revalidatePath('/alerts');
}

export async function markAllAlertsAsRead() {
    const session = await getSession();
    if (!session || !session.workspaceId) return;

    await prisma.alert.updateMany({
        where: {
            workspaceId: session.workspaceId,
            isRead: false,
        },
        data: { isRead: true },
    });
    revalidatePath('/alerts');
}
