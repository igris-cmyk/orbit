'use client';

import { motion } from 'framer-motion';
import {
    Calendar, MessageSquare, FileText, Package, Bell,
    CheckCircle2, Clock, AlertTriangle, User, Zap, Activity as ActivityIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { activityEvents as mockEvents, ActivityEvent } from '@/lib/mock-data';
import { useState, useEffect } from 'react';
import { useIntelligence } from '@/context/intelligence-context';

const eventConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    booking_confirmed: { icon: Calendar, color: 'text-success', bg: 'bg-success/10' },
// ... (rest of config is same, just context)
    booking_completed: { icon: CheckCircle2, color: 'text-primary-light', bg: 'bg-primary/10' },
    reminder_sent: { icon: Clock, color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
    form_completed: { icon: FileText, color: 'text-success', bg: 'bg-success/10' },
    form_overdue: { icon: AlertTriangle, color: 'text-error', bg: 'bg-error/10' },
    staff_replied: { icon: MessageSquare, color: 'text-primary-light', bg: 'bg-primary/10' },
    inventory_updated: { icon: Package, color: 'text-accent-violet', bg: 'bg-accent-violet/10' },
    inventory_alert: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
    lead_captured: { icon: User, color: 'text-success', bg: 'bg-success/10' },
    message_received: { icon: MessageSquare, color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
    automation_triggered: { icon: Zap, color: 'text-accent-violet', bg: 'bg-accent-violet/10' },
};

export default function ActivityPage() {
    const { isDemoMode } = useIntelligence();
    const [events, setEvents] = useState<ActivityEvent[]>([]);

    useEffect(() => {
        if (isDemoMode) {
            setEvents(mockEvents);
        } else {
            // No real activity backend yet, show empty
            setEvents([]);
        }
    }, [isDemoMode]);

    const sorted = [...events].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Group by date
    const grouped = sorted.reduce((acc, event) => {
        const date = new Date(event.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        if (!acc[date]) acc[date] = [];
        acc[date].push(event);
        return acc;
    }, {} as Record<string, ActivityEvent[]>);

    return (
        <AppShell title="Activity" subtitle="Operational event timeline">
            <div className="max-w-3xl space-y-8">
                {Object.entries(grouped).map(([date, events], groupIndex) => (
                    <div key={date}>
                        <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">{date}</h3>
                        <div className="space-y-1">
                            {events.map((event, i) => {
                                const config = eventConfig[event.eventType] || { icon: ActivityIcon, color: 'text-text-muted', bg: 'bg-white/[0.06]' };
                                const Icon = config.icon;
                                const time = new Date(event.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

                                return (
                                    <motion.div
                                        key={event.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: groupIndex * 0.1 + i * 0.03 }}
                                        className="flex items-start gap-4 py-3 px-4 rounded-xl hover:bg-white/[0.03] transition-colors group"
                                    >
                                        <div className="flex flex-col items-center pt-0.5">
                                            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', config.bg)}>
                                                <Icon className={cn('w-4 h-4', config.color)} />
                                            </div>
                                            {i < events.length - 1 && <div className="w-px h-6 bg-white/[0.04] mt-1" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-text-primary">{event.description}</p>
                                            <p className="text-[10px] text-text-muted mt-0.5">{time}</p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </AppShell>
    );
}
