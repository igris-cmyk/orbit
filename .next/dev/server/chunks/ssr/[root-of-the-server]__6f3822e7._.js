module.exports = [
"[project]/src/lib/prisma.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "prisma",
    ()=>prisma
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs, [project]/node_modules/@prisma/client)");
;
const globalForPrisma = /*TURBOPACK member replacement*/ __turbopack_context__.g;
const prisma = globalForPrisma.prisma || new __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__["PrismaClient"]({
    log: [
        'query'
    ]
});
if ("TURBOPACK compile-time truthy", 1) globalForPrisma.prisma = prisma;
}),
"[project]/src/lib/mock-data.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// ============================
// MOCK DATA — Orbit Platform
// ============================
__turbopack_context__.s([
    "activityEvents",
    ()=>activityEvents,
    "alerts",
    ()=>alerts,
    "bookings",
    ()=>bookings,
    "contacts",
    ()=>contacts,
    "conversations",
    ()=>conversations,
    "dashboardStats",
    ()=>dashboardStats,
    "formSubmissions",
    ()=>formSubmissions,
    "inventoryItems",
    ()=>inventoryItems,
    "staffMembers",
    ()=>staffMembers
]);
const contacts = [
    {
        id: 'c1',
        name: 'Sarah Mitchell',
        email: 'sarah@example.com',
        phone: '+1 555-0101',
        source: 'website',
        createdAt: '2026-02-12T08:30:00Z'
    },
    {
        id: 'c2',
        name: 'James Rodriguez',
        email: 'james.r@example.com',
        phone: '+1 555-0102',
        source: 'referral',
        createdAt: '2026-02-11T14:20:00Z'
    },
    {
        id: 'c3',
        name: 'Emily Chen',
        email: 'emily.c@example.com',
        phone: '+1 555-0103',
        source: 'social',
        createdAt: '2026-02-11T09:15:00Z'
    },
    {
        id: 'c4',
        name: 'Michael Thompson',
        email: 'michael.t@example.com',
        phone: '+1 555-0104',
        source: 'walk-in',
        createdAt: '2026-02-10T16:45:00Z'
    },
    {
        id: 'c5',
        name: 'Olivia Parker',
        email: 'olivia.p@example.com',
        phone: '+1 555-0105',
        source: 'website',
        createdAt: '2026-02-10T11:00:00Z'
    },
    {
        id: 'c6',
        name: 'Daniel Kim',
        email: 'daniel.k@example.com',
        phone: '+1 555-0106',
        source: 'referral',
        createdAt: '2026-02-09T13:30:00Z'
    }
];
const bookings = [
    {
        id: 'b1',
        contactId: 'c1',
        contactName: 'Sarah Mitchell',
        service: 'Deep Cleaning',
        staffName: 'Alex Johnson',
        scheduledAt: '2026-02-12T09:00:00Z',
        status: 'confirmed',
        duration: 120,
        price: 250
    },
    {
        id: 'b2',
        contactId: 'c2',
        contactName: 'James Rodriguez',
        service: 'HVAC Maintenance',
        staffName: 'Maria Garcia',
        scheduledAt: '2026-02-12T10:30:00Z',
        status: 'confirmed',
        duration: 90,
        price: 180
    },
    {
        id: 'b3',
        contactId: 'c3',
        contactName: 'Emily Chen',
        service: 'Plumbing Repair',
        staffName: 'Robert Davis',
        scheduledAt: '2026-02-12T13:00:00Z',
        status: 'pending',
        duration: 60,
        price: 150
    },
    {
        id: 'b4',
        contactId: 'c4',
        contactName: 'Michael Thompson',
        service: 'Electrical Inspection',
        staffName: 'Alex Johnson',
        scheduledAt: '2026-02-12T15:00:00Z',
        status: 'pending',
        duration: 45,
        price: 120
    },
    {
        id: 'b5',
        contactId: 'c5',
        contactName: 'Olivia Parker',
        service: 'Deep Cleaning',
        staffName: 'Maria Garcia',
        scheduledAt: '2026-02-11T09:00:00Z',
        status: 'completed',
        duration: 120,
        price: 250
    },
    {
        id: 'b6',
        contactId: 'c6',
        contactName: 'Daniel Kim',
        service: 'Lawn Care',
        staffName: 'Robert Davis',
        scheduledAt: '2026-02-11T14:00:00Z',
        status: 'no-show',
        duration: 90,
        price: 100
    }
];
const conversations = [
    {
        id: 'conv1',
        contactId: 'c1',
        contactName: 'Sarah Mitchell',
        contactEmail: 'sarah@example.com',
        channel: 'email',
        lastMessage: 'Looking forward to the appointment tomorrow!',
        lastMessageAt: '2026-02-12T08:45:00Z',
        unread: true,
        messages: [
            {
                id: 'm1',
                conversationId: 'conv1',
                direction: 'inbound',
                content: 'Hi, I\'d like to book a deep cleaning for my apartment.',
                channel: 'email',
                sentAt: '2026-02-11T10:00:00Z'
            },
            {
                id: 'm2',
                conversationId: 'conv1',
                direction: 'outbound',
                content: 'Thank you for reaching out! We have availability tomorrow at 9 AM. Would that work for you?',
                channel: 'email',
                sentAt: '2026-02-11T10:15:00Z',
                isAutomated: true
            },
            {
                id: 'm3',
                conversationId: 'conv1',
                direction: 'inbound',
                content: 'That works perfectly! Please confirm the booking.',
                channel: 'email',
                sentAt: '2026-02-11T10:30:00Z'
            },
            {
                id: 'm4',
                conversationId: 'conv1',
                direction: 'outbound',
                content: 'Your booking is confirmed for Feb 12 at 9:00 AM. Alex Johnson will be your technician. A reminder will be sent 2 hours before.',
                channel: 'email',
                sentAt: '2026-02-11T10:32:00Z',
                isAutomated: true
            },
            {
                id: 'm5',
                conversationId: 'conv1',
                direction: 'inbound',
                content: 'Looking forward to the appointment tomorrow!',
                channel: 'email',
                sentAt: '2026-02-12T08:45:00Z'
            }
        ]
    },
    {
        id: 'conv2',
        contactId: 'c2',
        contactName: 'James Rodriguez',
        contactEmail: 'james.r@example.com',
        channel: 'sms',
        lastMessage: 'Do I need to be home during the maintenance?',
        lastMessageAt: '2026-02-12T07:20:00Z',
        unread: true,
        messages: [
            {
                id: 'm6',
                conversationId: 'conv2',
                direction: 'outbound',
                content: 'Hi James, your HVAC maintenance is scheduled for tomorrow at 10:30 AM.',
                channel: 'sms',
                sentAt: '2026-02-11T16:00:00Z',
                isAutomated: true
            },
            {
                id: 'm7',
                conversationId: 'conv2',
                direction: 'inbound',
                content: 'Thanks for the reminder. Do I need to be home during the maintenance?',
                channel: 'sms',
                sentAt: '2026-02-12T07:20:00Z'
            }
        ]
    },
    {
        id: 'conv3',
        contactId: 'c3',
        contactName: 'Emily Chen',
        contactEmail: 'emily.c@example.com',
        channel: 'email',
        lastMessage: 'We\'ve received your intake form. See you soon!',
        lastMessageAt: '2026-02-11T14:00:00Z',
        unread: false,
        messages: [
            {
                id: 'm8',
                conversationId: 'conv3',
                direction: 'inbound',
                content: 'I need a plumber for a leaking faucet. Is anyone available this week?',
                channel: 'email',
                sentAt: '2026-02-11T09:15:00Z'
            },
            {
                id: 'm9',
                conversationId: 'conv3',
                direction: 'outbound',
                content: 'Hi Emily, we can schedule you for Wed Feb 12 at 1 PM. Please fill out the intake form: [link]',
                channel: 'email',
                sentAt: '2026-02-11T09:30:00Z'
            },
            {
                id: 'm10',
                conversationId: 'conv3',
                direction: 'inbound',
                content: 'Form submitted. Thanks!',
                channel: 'email',
                sentAt: '2026-02-11T12:00:00Z'
            },
            {
                id: 'm11',
                conversationId: 'conv3',
                direction: 'outbound',
                content: 'We\'ve received your intake form. See you soon!',
                channel: 'email',
                sentAt: '2026-02-11T14:00:00Z',
                isAutomated: true
            }
        ]
    },
    {
        id: 'conv4',
        contactId: 'c5',
        contactName: 'Olivia Parker',
        contactEmail: 'olivia.p@example.com',
        channel: 'email',
        lastMessage: 'How was your experience? We\'d love your feedback.',
        lastMessageAt: '2026-02-11T17:00:00Z',
        unread: false,
        messages: [
            {
                id: 'm12',
                conversationId: 'conv4',
                direction: 'outbound',
                content: 'Hi Olivia, your deep cleaning is complete. How was your experience? We\'d love your feedback.',
                channel: 'email',
                sentAt: '2026-02-11T17:00:00Z',
                isAutomated: true
            }
        ]
    }
];
const formSubmissions = [
    {
        id: 'f1',
        templateName: 'Service Intake Form',
        contactName: 'Sarah Mitchell',
        status: 'completed',
        submittedAt: '2026-02-11T11:00:00Z',
        dueAt: '2026-02-11T23:59:00Z'
    },
    {
        id: 'f2',
        templateName: 'Service Intake Form',
        contactName: 'Emily Chen',
        status: 'completed',
        submittedAt: '2026-02-11T12:00:00Z',
        dueAt: '2026-02-11T23:59:00Z'
    },
    {
        id: 'f3',
        templateName: 'Pre-Service Checklist',
        contactName: 'James Rodriguez',
        status: 'pending',
        submittedAt: null,
        dueAt: '2026-02-12T09:00:00Z'
    },
    {
        id: 'f4',
        templateName: 'Feedback Survey',
        contactName: 'Olivia Parker',
        status: 'overdue',
        submittedAt: null,
        dueAt: '2026-02-11T23:59:00Z'
    },
    {
        id: 'f5',
        templateName: 'Service Intake Form',
        contactName: 'Michael Thompson',
        status: 'pending',
        submittedAt: null,
        dueAt: '2026-02-12T14:00:00Z'
    }
];
const inventoryItems = [
    {
        id: 'inv1',
        name: 'Nitrile Gloves (Box)',
        currentStock: 12,
        minThreshold: 15,
        unit: 'boxes',
        dailyUsageRate: 4,
        daysUntilEmpty: 3
    },
    {
        id: 'inv2',
        name: 'All-Purpose Cleaner',
        currentStock: 28,
        minThreshold: 10,
        unit: 'bottles',
        dailyUsageRate: 3,
        daysUntilEmpty: 9
    },
    {
        id: 'inv3',
        name: 'HVAC Filters',
        currentStock: 8,
        minThreshold: 5,
        unit: 'units',
        dailyUsageRate: 1,
        daysUntilEmpty: 8
    },
    {
        id: 'inv4',
        name: 'Plumbing O-Rings (Pack)',
        currentStock: 45,
        minThreshold: 20,
        unit: 'packs',
        dailyUsageRate: 5,
        daysUntilEmpty: 9
    },
    {
        id: 'inv5',
        name: 'Microfiber Cloths',
        currentStock: 6,
        minThreshold: 10,
        unit: 'packs',
        dailyUsageRate: 2,
        daysUntilEmpty: 3
    },
    {
        id: 'inv6',
        name: 'Electrical Tape',
        currentStock: 30,
        minThreshold: 8,
        unit: 'rolls',
        dailyUsageRate: 2,
        daysUntilEmpty: 15
    },
    {
        id: 'inv7',
        name: 'Pipe Sealant',
        currentStock: 18,
        minThreshold: 6,
        unit: 'tubes',
        dailyUsageRate: 1,
        daysUntilEmpty: 18
    },
    {
        id: 'inv8',
        name: 'Trash Bags (Roll)',
        currentStock: 4,
        minThreshold: 8,
        unit: 'rolls',
        dailyUsageRate: 3,
        daysUntilEmpty: 1
    }
];
const alerts = [
    {
        id: 'a1',
        type: 'inventory',
        severity: 'critical',
        title: 'Trash bags will run out tomorrow',
        description: 'Based on current booking volume (3/day usage), trash bag supply will be depleted within 24 hours. Order now to avoid service disruption.',
        isRead: false,
        createdAt: '2026-02-12T06:00:00Z',
        actionLabel: 'Order Now'
    },
    {
        id: 'a2',
        type: 'inventory',
        severity: 'warning',
        title: 'Gloves will run out in 3 days',
        description: 'Nitrile glove stock (12 boxes) is below threshold. At current booking pace, supply runs out by Feb 15.',
        isRead: false,
        createdAt: '2026-02-12T06:00:00Z',
        actionLabel: 'Reorder'
    },
    {
        id: 'a3',
        type: 'form',
        severity: 'warning',
        title: '1 form overdue — Feedback Survey',
        description: 'Olivia Parker\'s feedback survey was due yesterday. Consider sending a follow-up reminder.',
        isRead: false,
        createdAt: '2026-02-12T00:05:00Z',
        actionLabel: 'Send Reminder'
    },
    {
        id: 'a4',
        type: 'booking',
        severity: 'info',
        title: 'No-show yesterday: Daniel Kim',
        description: 'Daniel Kim did not show up for his Lawn Care appointment. This is their first no-show.',
        isRead: true,
        createdAt: '2026-02-11T15:00:00Z',
        actionLabel: 'Follow Up'
    },
    {
        id: 'a5',
        type: 'communication',
        severity: 'info',
        title: '2 unread messages in inbox',
        description: 'Sarah Mitchell and James Rodriguez have unanswered messages. Average response time: 24min.',
        isRead: false,
        createdAt: '2026-02-12T09:00:00Z',
        actionLabel: 'Open Inbox'
    },
    {
        id: 'a6',
        type: 'inventory',
        severity: 'warning',
        title: 'Microfiber cloths below minimum',
        description: 'Stock at 6 packs, threshold is 10. Estimated 3 days until depletion at current usage rate.',
        isRead: true,
        createdAt: '2026-02-12T06:00:00Z',
        actionLabel: 'Reorder'
    }
];
const activityEvents = [
    {
        id: 'ae1',
        eventType: 'lead_captured',
        description: 'New lead captured: Sarah Mitchell via website',
        entityType: 'contact',
        entityId: 'c1',
        createdAt: '2026-02-12T08:30:00Z'
    },
    {
        id: 'ae2',
        eventType: 'message_received',
        description: 'Sarah Mitchell sent a booking inquiry',
        entityType: 'conversation',
        entityId: 'conv1',
        createdAt: '2026-02-12T08:45:00Z'
    },
    {
        id: 'ae3',
        eventType: 'booking_confirmed',
        description: 'Booking confirmed: Sarah Mitchell — Deep Cleaning at 9:00 AM',
        entityType: 'booking',
        entityId: 'b1',
        createdAt: '2026-02-12T09:00:00Z'
    },
    {
        id: 'ae4',
        eventType: 'automation_triggered',
        description: 'Welcome email sent to Sarah Mitchell',
        entityType: 'conversation',
        entityId: 'conv1',
        createdAt: '2026-02-12T09:01:00Z'
    },
    {
        id: 'ae5',
        eventType: 'form_completed',
        description: 'Emily Chen completed Service Intake Form',
        entityType: 'form',
        entityId: 'f2',
        createdAt: '2026-02-11T12:00:00Z'
    },
    {
        id: 'ae6',
        eventType: 'reminder_sent',
        description: 'Appointment reminder sent to James Rodriguez',
        entityType: 'booking',
        entityId: 'b2',
        createdAt: '2026-02-11T16:00:00Z'
    },
    {
        id: 'ae7',
        eventType: 'booking_completed',
        description: 'Olivia Parker — Deep Cleaning completed',
        entityType: 'booking',
        entityId: 'b5',
        createdAt: '2026-02-11T11:30:00Z'
    },
    {
        id: 'ae8',
        eventType: 'inventory_updated',
        description: 'Inventory deducted: 1 box Nitrile Gloves, 2 bottles All-Purpose Cleaner',
        entityType: 'inventory',
        entityId: 'inv1',
        createdAt: '2026-02-11T11:35:00Z'
    },
    {
        id: 'ae9',
        eventType: 'inventory_alert',
        description: 'Trash bags stock critically low — 4 rolls remaining',
        entityType: 'inventory',
        entityId: 'inv8',
        createdAt: '2026-02-12T06:00:00Z'
    },
    {
        id: 'ae10',
        eventType: 'form_overdue',
        description: 'Feedback Survey overdue for Olivia Parker',
        entityType: 'form',
        entityId: 'f4',
        createdAt: '2026-02-12T00:05:00Z'
    },
    {
        id: 'ae11',
        eventType: 'staff_replied',
        description: 'Alex Johnson replied to Emily Chen\'s inquiry',
        entityType: 'conversation',
        entityId: 'conv3',
        createdAt: '2026-02-11T09:30:00Z'
    },
    {
        id: 'ae12',
        eventType: 'booking_confirmed',
        description: 'Booking confirmed: James Rodriguez — HVAC Maintenance at 10:30 AM',
        entityType: 'booking',
        entityId: 'b2',
        createdAt: '2026-02-11T14:20:00Z'
    }
];
const staffMembers = [
    {
        id: 's1',
        name: 'Alex Johnson',
        email: 'alex@orbit.app',
        role: 'Senior Technician',
        status: 'active',
        todayBookings: 2,
        completedToday: 0
    },
    {
        id: 's2',
        name: 'Maria Garcia',
        email: 'maria@orbit.app',
        role: 'Cleaning Specialist',
        status: 'active',
        todayBookings: 1,
        completedToday: 0
    },
    {
        id: 's3',
        name: 'Robert Davis',
        email: 'robert@orbit.app',
        role: 'Plumbing Expert',
        status: 'away',
        todayBookings: 1,
        completedToday: 0
    },
    {
        id: 's4',
        name: 'Lisa Wang',
        email: 'lisa@orbit.app',
        role: 'Office Manager',
        status: 'active',
        todayBookings: 0,
        completedToday: 0
    }
];
const dashboardStats = {
    healthScore: 82,
    todayBookings: 4,
    pendingForms: 2,
    unreadMessages: 2,
    inventoryAlerts: 3,
    responseTime: '24 min',
    noShowRate: 8,
    revenueToday: 700,
    bookingsThisWeek: [
        6,
        8,
        5,
        4,
        7,
        3,
        4
    ]
};
}),
"[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"400358601bd8d97458dcb3e36b7da899cde0017739":"getDashboardData"},"",""] */ __turbopack_context__.s([
    "getDashboardData",
    ()=>getDashboardData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/prisma.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mock-data.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
;
;
;
async function getDashboardData(workspaceId) {
    // If no workspace provided (or for demo), we might want to return mock data
    // OR if DB is empty, return mock data.
    try {
        if (!workspaceId) {
            // Check if there is ANY workspace
            const workspace = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].workspace.findFirst();
            if (workspace) {
                workspaceId = workspace.id;
            } else {
                // No workspace at all -> Return Mocks
                return {
                    stats: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dashboardStats"],
                    alerts: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["alerts"],
                    events: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityEvents"]
                };
            }
        }
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        // 1. Fetch Stats
        const todayBookingsCount = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.count({
            where: {
                workspaceId,
                scheduledAt: {
                    gte: startOfDay
                }
            }
        });
        // 2. Calculate Revenue
        const todayRevenue = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findMany({
            where: {
                workspaceId,
                scheduledAt: {
                    gte: startOfDay
                },
                status: {
                    not: 'cancelled'
                } // Assuming mock status logic
            },
            include: {
                service: true
            }
        });
        const revenue = todayRevenue.reduce((acc, curr)=>acc + curr.service.price, 0);
        // 3. Pending Forms (Mocked for now as we don't have full form logic)
        const pendingForms = 0;
        // 4. Alerts (Real alerts from DB)
        const dbAlerts = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].alert.findMany({
            where: {
                workspaceId,
                isRead: false
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 5
        });
        // 5. Activity Events (Real from DB)
        const dbEvents = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].activityEvent.findMany({
            where: {
                workspaceId
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 10
        });
        // Construct Stats Object
        const stats = {
            healthScore: 92,
            todayBookings: todayBookingsCount,
            pendingForms: pendingForms,
            unreadMessages: 0,
            inventoryAlerts: dbAlerts.filter((a)=>a.type === 'inventory').length,
            responseTime: '12 min',
            noShowRate: 0,
            revenueToday: revenue,
            bookingsThisWeek: [
                0,
                0,
                0,
                0,
                0,
                0,
                todayBookingsCount
            ] // Placeholder
        };
        return {
            stats,
            alerts: dbAlerts.length > 0 ? dbAlerts : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["alerts"],
            events: dbEvents.length > 0 ? dbEvents : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityEvents"] // Fallback to mock events
        };
    } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        // Fallback to mocks on error
        return {
            stats: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dashboardStats"],
            alerts: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["alerts"],
            events: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mock$2d$data$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityEvents"]
        };
    }
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    getDashboardData
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(getDashboardData, "400358601bd8d97458dcb3e36b7da899cde0017739", null);
}),
"[project]/.next-internal/server/app/(app)/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$dashboard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)");
;
}),
"[project]/.next-internal/server/app/(app)/dashboard/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "400358601bd8d97458dcb3e36b7da899cde0017739",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$dashboard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getDashboardData"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f28$app$292f$dashboard$2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$src$2f$app$2f$actions$2f$dashboard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/.next-internal/server/app/(app)/dashboard/page/actions.js { ACTIONS_MODULE0 => "[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$dashboard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/actions/dashboard.ts [app-rsc] (ecmascript)");
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

/* eslint-disable import/no-extraneous-dependencies */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "registerServerReference", {
    enumerable: true,
    get: function() {
        return _server.registerServerReference;
    }
});
const _server = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)"); //# sourceMappingURL=server-reference.js.map
}),
"[externals]/@prisma/client [external] (@prisma/client, cjs, [project]/node_modules/@prisma/client)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("@prisma/client-2c3a283f134fdcb6", () => require("@prisma/client-2c3a283f134fdcb6"));

module.exports = mod;
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

// This function ensures that all the exported values are valid server actions,
// during the runtime. By definition all actions are required to be async
// functions, but here we can only check that they are functions.
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ensureServerEntryExports", {
    enumerable: true,
    get: function() {
        return ensureServerEntryExports;
    }
});
function ensureServerEntryExports(actions) {
    for(let i = 0; i < actions.length; i++){
        const action = actions[i];
        if (typeof action !== 'function') {
            throw Object.defineProperty(new Error(`A "use server" file can only export async functions, found ${typeof action}.\nRead more: https://nextjs.org/docs/messages/invalid-use-server-value`), "__NEXT_ERROR_CODE", {
                value: "E352",
                enumerable: false,
                configurable: true
            });
        }
    }
} //# sourceMappingURL=action-validate.js.map
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__6f3822e7._.js.map