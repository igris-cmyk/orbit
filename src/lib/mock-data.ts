// ============================
// MOCK DATA — Orbit Platform
// ============================

export interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string;
    source: string;
    createdAt: string;
    avatar?: string;
}

export interface Booking {
    id: string;
    contactId: string;
    contactName: string;
    service: string;
    staffName: string;
    scheduledAt: string;
    status: string;
    duration: number;
    price: number;
}

export interface Message {
    id: string;
    conversationId: string;
    direction: string;
    content: string;
    channel: string;
    sentAt: string;
    isAutomated?: boolean;
}

export interface Conversation {
    id: string;
    contactId: string;
    contactName: string;
    contactEmail: string;
    channel: string;
    lastMessage: string;
    lastMessageAt: string;
    unread: boolean;
    messages: Message[];
}

export interface FormSubmission {
    id: string;
    templateName: string;
    contactName: string;
    status: string;
    submittedAt: string | null;
    dueAt: string;
}

export interface InventoryItem {
    id: string;
    name: string;
    currentStock: number;
    minThreshold: number;
    unit: string;
    dailyUsageRate: number;
    daysUntilEmpty: number;
}

export interface Alert {
    id: string;
    type: string;
    severity: string;
    title: string;
    description: string | null;
    isRead: boolean;
    createdAt: string;
    actionLabel?: string;
}

export interface ActivityEvent {
    id: string;
    eventType: string;
    description: string;
    entityType: string | null;
    entityId: string | null;
    createdAt: string;
    icon?: string;
}

export interface StaffMember {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    status: string;
    todayBookings: number;
    completedToday: number;
}

export interface DashboardStats {
    healthScore: number;
    todayBookings: number;
    pendingForms: number;
    unreadMessages: number;
    inventoryAlerts: number;
    responseTime: string;
    noShowRate: number;
    revenueToday: number;
    bookingsThisWeek: number[];
}

// ---- CONTACTS ----
export const contacts: Contact[] = [
    { id: 'c1', name: 'Sarah Mitchell', email: 'sarah@example.com', phone: '+1 555-0101', source: 'website', createdAt: '2026-02-12T08:30:00Z' },
    { id: 'c2', name: 'James Rodriguez', email: 'james.r@example.com', phone: '+1 555-0102', source: 'referral', createdAt: '2026-02-11T14:20:00Z' },
    { id: 'c3', name: 'Emily Chen', email: 'emily.c@example.com', phone: '+1 555-0103', source: 'social', createdAt: '2026-02-11T09:15:00Z' },
    { id: 'c4', name: 'Michael Thompson', email: 'michael.t@example.com', phone: '+1 555-0104', source: 'walk-in', createdAt: '2026-02-10T16:45:00Z' },
    { id: 'c5', name: 'Olivia Parker', email: 'olivia.p@example.com', phone: '+1 555-0105', source: 'website', createdAt: '2026-02-10T11:00:00Z' },
    { id: 'c6', name: 'Daniel Kim', email: 'daniel.k@example.com', phone: '+1 555-0106', source: 'referral', createdAt: '2026-02-09T13:30:00Z' },
];

// ---- BOOKINGS ----
export const bookings: Booking[] = [
    { id: 'b1', contactId: 'c1', contactName: 'Sarah Mitchell', service: 'Deep Cleaning', staffName: 'Alex Johnson', scheduledAt: '2026-02-12T09:00:00Z', status: 'confirmed', duration: 120, price: 250 },
    { id: 'b2', contactId: 'c2', contactName: 'James Rodriguez', service: 'HVAC Maintenance', staffName: 'Maria Garcia', scheduledAt: '2026-02-12T10:30:00Z', status: 'confirmed', duration: 90, price: 180 },
    { id: 'b3', contactId: 'c3', contactName: 'Emily Chen', service: 'Plumbing Repair', staffName: 'Robert Davis', scheduledAt: '2026-02-12T13:00:00Z', status: 'pending', duration: 60, price: 150 },
    { id: 'b4', contactId: 'c4', contactName: 'Michael Thompson', service: 'Electrical Inspection', staffName: 'Alex Johnson', scheduledAt: '2026-02-12T15:00:00Z', status: 'pending', duration: 45, price: 120 },
    { id: 'b5', contactId: 'c5', contactName: 'Olivia Parker', service: 'Deep Cleaning', staffName: 'Maria Garcia', scheduledAt: '2026-02-11T09:00:00Z', status: 'completed', duration: 120, price: 250 },
    { id: 'b6', contactId: 'c6', contactName: 'Daniel Kim', service: 'Lawn Care', staffName: 'Robert Davis', scheduledAt: '2026-02-11T14:00:00Z', status: 'no-show', duration: 90, price: 100 },
];

// ---- CONVERSATIONS ----
export const conversations: Conversation[] = [
    {
        id: 'conv1', contactId: 'c1', contactName: 'Sarah Mitchell', contactEmail: 'sarah@example.com', channel: 'email',
        lastMessage: 'Looking forward to the appointment tomorrow!', lastMessageAt: '2026-02-12T08:45:00Z', unread: true,
        messages: [
            { id: 'm1', conversationId: 'conv1', direction: 'inbound', content: 'Hi, I\'d like to book a deep cleaning for my apartment.', channel: 'email', sentAt: '2026-02-11T10:00:00Z' },
            { id: 'm2', conversationId: 'conv1', direction: 'outbound', content: 'Thank you for reaching out! We have availability tomorrow at 9 AM. Would that work for you?', channel: 'email', sentAt: '2026-02-11T10:15:00Z', isAutomated: true },
            { id: 'm3', conversationId: 'conv1', direction: 'inbound', content: 'That works perfectly! Please confirm the booking.', channel: 'email', sentAt: '2026-02-11T10:30:00Z' },
            { id: 'm4', conversationId: 'conv1', direction: 'outbound', content: 'Your booking is confirmed for Feb 12 at 9:00 AM. Alex Johnson will be your technician. A reminder will be sent 2 hours before.', channel: 'email', sentAt: '2026-02-11T10:32:00Z', isAutomated: true },
            { id: 'm5', conversationId: 'conv1', direction: 'inbound', content: 'Looking forward to the appointment tomorrow!', channel: 'email', sentAt: '2026-02-12T08:45:00Z' },
        ],
    },
    {
        id: 'conv2', contactId: 'c2', contactName: 'James Rodriguez', contactEmail: 'james.r@example.com', channel: 'sms',
        lastMessage: 'Do I need to be home during the maintenance?', lastMessageAt: '2026-02-12T07:20:00Z', unread: true,
        messages: [
            { id: 'm6', conversationId: 'conv2', direction: 'outbound', content: 'Hi James, your HVAC maintenance is scheduled for tomorrow at 10:30 AM.', channel: 'sms', sentAt: '2026-02-11T16:00:00Z', isAutomated: true },
            { id: 'm7', conversationId: 'conv2', direction: 'inbound', content: 'Thanks for the reminder. Do I need to be home during the maintenance?', channel: 'sms', sentAt: '2026-02-12T07:20:00Z' },
        ],
    },
    {
        id: 'conv3', contactId: 'c3', contactName: 'Emily Chen', contactEmail: 'emily.c@example.com', channel: 'email',
        lastMessage: 'We\'ve received your intake form. See you soon!', lastMessageAt: '2026-02-11T14:00:00Z', unread: false,
        messages: [
            { id: 'm8', conversationId: 'conv3', direction: 'inbound', content: 'I need a plumber for a leaking faucet. Is anyone available this week?', channel: 'email', sentAt: '2026-02-11T09:15:00Z' },
            { id: 'm9', conversationId: 'conv3', direction: 'outbound', content: 'Hi Emily, we can schedule you for Wed Feb 12 at 1 PM. Please fill out the intake form: [link]', channel: 'email', sentAt: '2026-02-11T09:30:00Z' },
            { id: 'm10', conversationId: 'conv3', direction: 'inbound', content: 'Form submitted. Thanks!', channel: 'email', sentAt: '2026-02-11T12:00:00Z' },
            { id: 'm11', conversationId: 'conv3', direction: 'outbound', content: 'We\'ve received your intake form. See you soon!', channel: 'email', sentAt: '2026-02-11T14:00:00Z', isAutomated: true },
        ],
    },
    {
        id: 'conv4', contactId: 'c5', contactName: 'Olivia Parker', contactEmail: 'olivia.p@example.com', channel: 'email',
        lastMessage: 'How was your experience? We\'d love your feedback.', lastMessageAt: '2026-02-11T17:00:00Z', unread: false,
        messages: [
            { id: 'm12', conversationId: 'conv4', direction: 'outbound', content: 'Hi Olivia, your deep cleaning is complete. How was your experience? We\'d love your feedback.', channel: 'email', sentAt: '2026-02-11T17:00:00Z', isAutomated: true },
        ],
    },
];

// ---- FORM SUBMISSIONS ----
export const formSubmissions: FormSubmission[] = [
    { id: 'f1', templateName: 'Service Intake Form', contactName: 'Sarah Mitchell', status: 'completed', submittedAt: '2026-02-11T11:00:00Z', dueAt: '2026-02-11T23:59:00Z' },
    { id: 'f2', templateName: 'Service Intake Form', contactName: 'Emily Chen', status: 'completed', submittedAt: '2026-02-11T12:00:00Z', dueAt: '2026-02-11T23:59:00Z' },
    { id: 'f3', templateName: 'Pre-Service Checklist', contactName: 'James Rodriguez', status: 'pending', submittedAt: null, dueAt: '2026-02-12T09:00:00Z' },
    { id: 'f4', templateName: 'Feedback Survey', contactName: 'Olivia Parker', status: 'overdue', submittedAt: null, dueAt: '2026-02-11T23:59:00Z' },
    { id: 'f5', templateName: 'Service Intake Form', contactName: 'Michael Thompson', status: 'pending', submittedAt: null, dueAt: '2026-02-12T14:00:00Z' },
];

// ---- INVENTORY ----
export const inventoryItems: InventoryItem[] = [
    { id: 'inv1', name: 'Nitrile Gloves (Box)', currentStock: 12, minThreshold: 15, unit: 'boxes', dailyUsageRate: 4, daysUntilEmpty: 3 },
    { id: 'inv2', name: 'All-Purpose Cleaner', currentStock: 28, minThreshold: 10, unit: 'bottles', dailyUsageRate: 3, daysUntilEmpty: 9 },
    { id: 'inv3', name: 'HVAC Filters', currentStock: 8, minThreshold: 5, unit: 'units', dailyUsageRate: 1, daysUntilEmpty: 8 },
    { id: 'inv4', name: 'Plumbing O-Rings (Pack)', currentStock: 45, minThreshold: 20, unit: 'packs', dailyUsageRate: 5, daysUntilEmpty: 9 },
    { id: 'inv5', name: 'Microfiber Cloths', currentStock: 6, minThreshold: 10, unit: 'packs', dailyUsageRate: 2, daysUntilEmpty: 3 },
    { id: 'inv6', name: 'Electrical Tape', currentStock: 30, minThreshold: 8, unit: 'rolls', dailyUsageRate: 2, daysUntilEmpty: 15 },
    { id: 'inv7', name: 'Pipe Sealant', currentStock: 18, minThreshold: 6, unit: 'tubes', dailyUsageRate: 1, daysUntilEmpty: 18 },
    { id: 'inv8', name: 'Trash Bags (Roll)', currentStock: 4, minThreshold: 8, unit: 'rolls', dailyUsageRate: 3, daysUntilEmpty: 1 },
];

// ---- ALERTS ----
export const alerts: Alert[] = [
    { id: 'a1', type: 'inventory', severity: 'critical', title: 'Trash bags will run out tomorrow', description: 'Based on current booking volume (3/day usage), trash bag supply will be depleted within 24 hours. Order now to avoid service disruption.', isRead: false, createdAt: '2026-02-12T06:00:00Z', actionLabel: 'Order Now' },
    { id: 'a2', type: 'inventory', severity: 'warning', title: 'Gloves will run out in 3 days', description: 'Nitrile glove stock (12 boxes) is below threshold. At current booking pace, supply runs out by Feb 15.', isRead: false, createdAt: '2026-02-12T06:00:00Z', actionLabel: 'Reorder' },
    { id: 'a3', type: 'form', severity: 'warning', title: '1 form overdue — Feedback Survey', description: 'Olivia Parker\'s feedback survey was due yesterday. Consider sending a follow-up reminder.', isRead: false, createdAt: '2026-02-12T00:05:00Z', actionLabel: 'Send Reminder' },
    { id: 'a4', type: 'booking', severity: 'info', title: 'No-show yesterday: Daniel Kim', description: 'Daniel Kim did not show up for his Lawn Care appointment. This is their first no-show.', isRead: true, createdAt: '2026-02-11T15:00:00Z', actionLabel: 'Follow Up' },
    { id: 'a5', type: 'communication', severity: 'info', title: '2 unread messages in inbox', description: 'Sarah Mitchell and James Rodriguez have unanswered messages. Average response time: 24min.', isRead: false, createdAt: '2026-02-12T09:00:00Z', actionLabel: 'Open Inbox' },
    { id: 'a6', type: 'inventory', severity: 'warning', title: 'Microfiber cloths below minimum', description: 'Stock at 6 packs, threshold is 10. Estimated 3 days until depletion at current usage rate.', isRead: true, createdAt: '2026-02-12T06:00:00Z', actionLabel: 'Reorder' },
];

// ---- ACTIVITY EVENTS ----
export const activityEvents: ActivityEvent[] = [
    { id: 'ae1', eventType: 'lead_captured', description: 'New lead captured: Sarah Mitchell via website', entityType: 'contact', entityId: 'c1', createdAt: '2026-02-12T08:30:00Z' },
    { id: 'ae2', eventType: 'message_received', description: 'Sarah Mitchell sent a booking inquiry', entityType: 'conversation', entityId: 'conv1', createdAt: '2026-02-12T08:45:00Z' },
    { id: 'ae3', eventType: 'booking_confirmed', description: 'Booking confirmed: Sarah Mitchell — Deep Cleaning at 9:00 AM', entityType: 'booking', entityId: 'b1', createdAt: '2026-02-12T09:00:00Z' },
    { id: 'ae4', eventType: 'automation_triggered', description: 'Welcome email sent to Sarah Mitchell', entityType: 'conversation', entityId: 'conv1', createdAt: '2026-02-12T09:01:00Z' },
    { id: 'ae5', eventType: 'form_completed', description: 'Emily Chen completed Service Intake Form', entityType: 'form', entityId: 'f2', createdAt: '2026-02-11T12:00:00Z' },
    { id: 'ae6', eventType: 'reminder_sent', description: 'Appointment reminder sent to James Rodriguez', entityType: 'booking', entityId: 'b2', createdAt: '2026-02-11T16:00:00Z' },
    { id: 'ae7', eventType: 'booking_completed', description: 'Olivia Parker — Deep Cleaning completed', entityType: 'booking', entityId: 'b5', createdAt: '2026-02-11T11:30:00Z' },
    { id: 'ae8', eventType: 'inventory_updated', description: 'Inventory deducted: 1 box Nitrile Gloves, 2 bottles All-Purpose Cleaner', entityType: 'inventory', entityId: 'inv1', createdAt: '2026-02-11T11:35:00Z' },
    { id: 'ae9', eventType: 'inventory_alert', description: 'Trash bags stock critically low — 4 rolls remaining', entityType: 'inventory', entityId: 'inv8', createdAt: '2026-02-12T06:00:00Z' },
    { id: 'ae10', eventType: 'form_overdue', description: 'Feedback Survey overdue for Olivia Parker', entityType: 'form', entityId: 'f4', createdAt: '2026-02-12T00:05:00Z' },
    { id: 'ae11', eventType: 'staff_replied', description: 'Alex Johnson replied to Emily Chen\'s inquiry', entityType: 'conversation', entityId: 'conv3', createdAt: '2026-02-11T09:30:00Z' },
    { id: 'ae12', eventType: 'booking_confirmed', description: 'Booking confirmed: James Rodriguez — HVAC Maintenance at 10:30 AM', entityType: 'booking', entityId: 'b2', createdAt: '2026-02-11T14:20:00Z' },
];

// ---- STAFF ----
export const staffMembers: StaffMember[] = [
    { id: 's1', name: 'Alex Johnson', email: 'alex@orbit.app', role: 'Senior Technician', status: 'active', todayBookings: 2, completedToday: 0 },
    { id: 's2', name: 'Maria Garcia', email: 'maria@orbit.app', role: 'Cleaning Specialist', status: 'active', todayBookings: 1, completedToday: 0 },
    { id: 's3', name: 'Robert Davis', email: 'robert@orbit.app', role: 'Plumbing Expert', status: 'away', todayBookings: 1, completedToday: 0 },
    { id: 's4', name: 'Lisa Wang', email: 'lisa@orbit.app', role: 'Office Manager', status: 'active', todayBookings: 0, completedToday: 0 },
];

// ---- DASHBOARD STATS ----
export const dashboardStats: DashboardStats = {
    healthScore: 82,
    todayBookings: 4,
    pendingForms: 2,
    unreadMessages: 2,
    inventoryAlerts: 3,
    responseTime: '24 min',
    noShowRate: 8,
    revenueToday: 700,
    bookingsThisWeek: [6, 8, 5, 4, 7, 3, 4],
};

// ---- CO-PILOT SUGGESTIONS ----
export type RiskLevel = 'High' | 'Medium' | 'Low';

export interface Suggestion {
    id: string;
    title: string;
    description: string; // "Why It Matters"
    action: string;
    risk: RiskLevel;
    type: 'form' | 'inventory' | 'communication' | 'booking';
    impact: string; // "Increase Health Score by 3"
}

// ---- DEMO SCENARIOS (SEEDED DATA) ----
export const demoSuggestions: Suggestion[] = [
    {
        id: 's1',
        title: '3 Intake Forms Overdue',
        description: 'Delays in intake forms cause service bottlenecks.',
        action: 'Send automated reminders',
        risk: 'High',
        type: 'form',
        impact: 'Health Score +5'
    },
    {
        id: 's2',
        title: 'Gloves will run out in 3 days',
        description: 'Inventory critical for upcoming 12 bookings.',
        action: 'Notify Vendor A',
        risk: 'High',
        type: 'inventory',
        impact: 'Health Score +4'
    },
    {
        id: 's3',
        title: '2 Conversations waiting 12+ hours',
        description: 'Response time is exceeding SLA of 4 hours.',
        action: 'Send follow-up',
        risk: 'Medium',
        type: 'communication',
        impact: 'Health Score +3'
    },
    {
        id: 's4',
        title: 'One booking unassigned',
        description: 'Booking #B-109 for Friday requires a specialist.',
        action: 'Assign available staff',
        risk: 'Low',
        type: 'booking',
        impact: 'Health Score +2'
    },
    {
        id: 's5',
        title: 'Preventative Maintenance Due',
        description: 'HVAC Unit #4 at 123 Main St requires quarterly check.',
        action: 'Schedule Maintenance',
        risk: 'Medium',
        type: 'booking',
        impact: 'Health Score +3'
    },
    {
        id: 's6',
        title: 'Potential Lead Stalled',
        description: 'Lead "TechCorp" active on site for 20m without action.',
        action: 'Trigger Chat Prompt',
        risk: 'Medium',
        type: 'communication',
        impact: 'Health Score +2'
    }
];

export const demoStats: DashboardStats = {
    healthScore: 78,
    todayBookings: 18, // Increased
    pendingForms: 5,
    unreadMessages: 4,
    inventoryAlerts: 2,
    responseTime: '45 min',
    noShowRate: 12,
    revenueToday: 4250, // Increased
    bookingsThisWeek: [12, 15, 18, 14, 22, 19, 18], // Richer data
};

// ---- DEMO STAFF (for role-based demo) ----
export interface DemoStaffMember {
    id: string;
    userId: string;
    name: string;
    email: string;
    role: 'owner' | 'staff';
    staffRole: string;
    permissions: {
        inbox: boolean;
        bookings: boolean;
        forms: boolean;
        inventory: boolean;
    };
    avatar: string | null;
    hasPassword: boolean;
    status: 'active' | 'invited';
}

export interface DemoInvite {
    id: string;
    email: string;
    name: string;
    permissions: {
        inbox: boolean;
        bookings: boolean;
        forms: boolean;
        inventory: boolean;
    };
    expiresAt: string;
    createdAt: string;
}

export const demoStaffMembers: DemoStaffMember[] = [
    {
        id: 'ds1', userId: 'du1', name: 'Jordan Blake', email: 'jordan@careops.com',
        role: 'owner', staffRole: 'Admin', 
        permissions: { inbox: true, bookings: true, forms: true, inventory: true },
        avatar: null, hasPassword: true, status: 'active'
    },
    {
        id: 'ds2', userId: 'du2', name: 'Alex Johnson', email: 'alex@careops.com',
        role: 'staff', staffRole: 'Senior Technician',
        permissions: { inbox: true, bookings: true, forms: true, inventory: false },
        avatar: null, hasPassword: true, status: 'active'
    },
    {
        id: 'ds3', userId: 'du3', name: 'Maria Garcia', email: 'maria@careops.com',
        role: 'staff', staffRole: 'Cleaning Specialist',
        permissions: { inbox: true, bookings: true, forms: false, inventory: false },
        avatar: null, hasPassword: true, status: 'active'
    },
    {
        id: 'ds4', userId: 'du4', name: 'Robert Davis', email: 'robert@careops.com',
        role: 'staff', staffRole: 'Plumbing Expert',
        permissions: { inbox: false, bookings: true, forms: true, inventory: true },
        avatar: null, hasPassword: true, status: 'active'
    },
    {
        id: 'ds5', userId: 'du5', name: 'Lisa Wang', email: 'lisa@careops.com',
        role: 'staff', staffRole: 'Office Manager',
        permissions: { inbox: true, bookings: true, forms: true, inventory: true },
        avatar: null, hasPassword: false, status: 'invited'
    },
];

export const demoPendingInvites: DemoInvite[] = [
    {
        id: 'di1', email: 'sam@careops.com', name: 'Sam Patel',
        permissions: { inbox: true, bookings: true, forms: true, inventory: false },
        expiresAt: '2026-02-21T00:00:00Z', createdAt: '2026-02-14T10:30:00Z'
    },
];

