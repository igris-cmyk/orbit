'use server';

import { prisma } from '@/lib/prisma';
import { dashboardStats as mockStats, alerts as mockAlerts, activityEvents as mockEvents } from '@/lib/mock-data';

export async function getDashboardData(workspaceId?: string) {
    try {
        if (!workspaceId) {
            const workspace = await prisma.workspace.findFirst();
            if (workspace) {
                workspaceId = workspace.id;
            } else {
                return { stats: mockStats, alerts: mockAlerts, events: mockEvents };
            }
        }

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // 1. Fetch Stats
        const [todayBookingsCount, confirmedBookings, pendingForms, inventoryAlerts] = await Promise.all([
            prisma.booking.count({ where: { workspaceId, scheduledAt: { gte: startOfDay } } }),
            prisma.booking.findMany({ 
                where: { workspaceId, scheduledAt: { gte: startOfDay }, status: { not: 'cancelled' } },
                include: { service: true }
            }),
            prisma.formSubmission.count({ where: { status: 'pending' } }), // Global for now or filter by contact -> workspace
            prisma.inventoryItem.count({ where: { workspaceId, currentStock: { lte: prisma.inventoryItem.fields.minThreshold } } })
        ]);

        const revenue = confirmedBookings.reduce((acc, curr) => acc + curr.service.price, 0);

        // 2. Alerts
        const dbAlerts = await prisma.alert.findMany({
            where: { workspaceId, isRead: false },
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        // 3. Events
        const dbEvents = await prisma.activityEvent.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: 12
        });

        const stats = {
            healthScore: Math.min(100, 85 + (todayBookingsCount * 2) - (inventoryAlerts * 5)),
            todayBookings: todayBookingsCount,
            pendingForms: pendingForms,
            unreadMessages: 0,
            inventoryAlerts: inventoryAlerts,
            responseTime: '12 min',
            noShowRate: 0,
            revenueToday: revenue,
            bookingsThisWeek: [2, 5, 3, 8, todayBookingsCount] // Simplified
        };

        return {
            stats,
            alerts: dbAlerts.length > 0 ? dbAlerts.map(a => ({ ...a, createdAt: a.createdAt.toISOString() })) : mockAlerts,
            events: dbEvents.length > 0 ? dbEvents.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })) : mockEvents
        };

    } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        return { stats: mockStats, alerts: mockAlerts, events: mockEvents };
    }
}
