'use server';

import { prisma } from '@/lib/prisma';
import { dashboardStats as mockStats, alerts as mockAlerts, activityEvents as mockEvents } from '@/lib/mock-data';
import { DashboardStats } from '@/lib/mock-data';

export async function getDashboardData(workspaceId?: string) {
    // If no workspace provided (or for demo), we might want to return mock data
    // OR if DB is empty, return mock data.

    try {
        if (!workspaceId) {
            // Check if there is ANY workspace
            const workspace = await prisma.workspace.findFirst();
            if (workspace) {
                workspaceId = workspace.id;
            } else {
                // No workspace at all -> Return Mocks
                return {
                    stats: mockStats,
                    alerts: mockAlerts,
                    events: mockEvents
                };
            }
        }

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // 1. Fetch Stats
        const todayBookingsCount = await prisma.booking.count({
            where: {
                workspaceId,
                scheduledAt: { gte: startOfDay }
            }
        });

        // 2. Calculate Revenue
        const todayRevenue = await prisma.booking.findMany({
            where: {
                workspaceId,
                scheduledAt: { gte: startOfDay },
                status: { not: 'cancelled' } // Assuming mock status logic
            },
            include: { service: true }
        });

        const revenue = todayRevenue.reduce((acc, curr) => acc + curr.service.price, 0);

        // 3. Pending Forms (Mocked for now as we don't have full form logic)
        const pendingForms = 0;

        // 4. Alerts (Real alerts from DB)
        const dbAlertsRaw = await prisma.alert.findMany({
            where: { workspaceId, isRead: false },
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        const dbAlerts = dbAlertsRaw.map(alert => ({
            ...alert,
            type: alert.type as any, // Cast to match strict union type
            severity: alert.severity as any, // Cast to match strict union type
            createdAt: alert.createdAt.toISOString(),
            description: alert.description || '' // Handle null description
        }));

        // 5. Activity Events (Real from DB)
        const dbEventsRaw = await prisma.activityEvent.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        const dbEvents = dbEventsRaw.map(event => ({
            ...event,
            eventType: event.eventType as any, // Cast
            createdAt: event.createdAt.toISOString(),
            entityType: event.entityType || '', // Handle nulls if necessary
            entityId: event.entityId || ''
        }));

        // Construct Stats Object
        const stats: DashboardStats = {
            healthScore: 92, // Placeholder logic
            todayBookings: todayBookingsCount,
            pendingForms: pendingForms,
            unreadMessages: 0, // Placeholder
            inventoryAlerts: dbAlerts.filter(a => a.type === 'inventory').length,
            responseTime: '12 min', // Placeholder
            noShowRate: 0,
            revenueToday: revenue,
            bookingsThisWeek: [0, 0, 0, 0, 0, 0, todayBookingsCount] // Placeholder
        };

        return {
            stats,
            alerts: dbAlerts.length > 0 ? dbAlerts : mockAlerts, // Fallback to mock alerts if empty for nice UI
            events: dbEvents.length > 0 ? dbEvents : mockEvents // Fallback to mock events
        };

    } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        // Fallback to mocks on error
        return {
            stats: mockStats,
            alerts: mockAlerts,
            events: mockEvents
        };
    }
}
