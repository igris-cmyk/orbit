'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getInventory(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (!workspace) return [];
            workspaceId = workspace.id;
        }

        const items = await prisma.inventoryItem.findMany({
            where: { workspaceId },
            include: {
                logs: {
                    orderBy: { createdAt: 'desc' },
                    take: 10
                }
            },
            orderBy: { currentStock: 'asc' }
        });

        return items.map(item => {
            // Very basic estimation: 1 unit per day if no logs, else calculate from logs
            let dailyUsage = 1;
            if (item.logs.length > 1) {
                const oldest = item.logs[item.logs.length - 1];
                const latest = item.logs[0];
                const days = (latest.createdAt.getTime() - oldest.createdAt.getTime()) / (1000 * 60 * 60 * 24);
                if (days > 0) {
                    const totalChange = item.logs.reduce((sum: number, log: any) => sum + (log.change < 0 ? Math.abs(log.change) : 0), 0);
                    dailyUsage = totalChange / days;
                }
            }

            return {
                id: item.id,
                name: item.name,
                stock: item.currentStock,
                unit: item.unit || 'units',
                minStock: item.minThreshold || 10,
                daysUntilEmpty: Math.max(0, Math.floor(item.currentStock / (dailyUsage || 1))),
                status: item.currentStock <= (item.minThreshold || 10) ? 'low' : 'healthy',
                lastRestocked: item.logs.find(l => l.change > 0)?.createdAt.toISOString() || new Date().toISOString()
            };
        });
    } catch (error) {
        console.error('Failed to get inventory:', error);
        return [];
    }
}

export async function updateStock(id: string, change: number, reason?: string) {
    try {
        const item = await prisma.inventoryItem.update({
            where: { id },
            data: {
                currentStock: { increment: change }
            }
        });

        await prisma.inventoryLog.create({
            data: {
                itemId: id,
                change,
                reason: reason || 'Manual update'
            }
        });

        revalidatePath('/inventory');
        return item;
    } catch (error) {
        console.error('Failed to update stock:', error);
        throw error;
    }
}
