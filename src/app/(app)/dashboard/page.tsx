'use client';

import { motion } from 'framer-motion';
import { useState, useCallback } from 'react';
import {
    CheckCircle2, AlertTriangle, XCircle, Clock, Calendar,
    MessageSquare, FileText, Package, TrendingUp, TrendingDown,
    Play, ArrowUpRight, ArrowDownRight, Activity, Zap, User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    dashboardStats, alerts, activityEvents, bookings,
    inventoryItems, formSubmissions, conversations,
    type Alert, type ActivityEvent
} from '@/lib/mock-data';

// ---- Status Bar ----
function StatusBar() {
    const criticalCount = alerts.filter(a => a.severity === 'critical' && !a.isRead).length;
    const warningCount = alerts.filter(a => a.severity === 'warning' && !a.isRead).length;
    const isAllGood = criticalCount === 0 && warningCount === 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'rounded-2xl p-4 flex items-center justify-between glass',
                isAllGood ? 'border-success/20' : 'border-warning/20'
            )}
        >
            <div className="flex items-center gap-3">
                <div className={cn(
                    'w-3 h-3 rounded-full',
                    isAllGood ? 'bg-success animate-pulse' : 'bg-warning animate-pulse'
                )} />
                <span className="text-sm font-medium text-text-primary">
                    {isAllGood
                        ? 'All systems operational'
                        : `${criticalCount + warningCount} items need attention`}
                </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-text-muted">
                {criticalCount > 0 && (
                    <span className="flex items-center gap-1.5 text-error">
                        <XCircle className="w-3.5 h-3.5" /> {criticalCount} critical
                    </span>
                )}
                {warningCount > 0 && (
                    <span className="flex items-center gap-1.5 text-warning">
                        <AlertTriangle className="w-3.5 h-3.5" /> {warningCount} warnings
                    </span>
                )}
                <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Updated just now
                </span>
            </div>
        </motion.div>
    );
}

// ---- Health Score ----
function HealthScore({ score }: { score: number }) {
    const circumference = 2 * Math.PI * 52;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-2xl p-6 flex flex-col items-center justify-center"
        >
            <p className="text-overline text-text-muted uppercase tracking-wider mb-4">Business Health</p>
            <div className="relative w-32 h-32">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                    <motion.circle
                        cx="60" cy="60" r="52" fill="none" stroke={color} strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1], delay: 0.5 }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="text-3xl font-bold text-text-primary font-mono"
                    >
                        {score}
                    </motion.span>
                    <span className="text-xs text-text-muted">/100</span>
                </div>
            </div>
            <div className="mt-4 space-y-1.5 w-full text-xs">
                <div className="flex justify-between text-text-secondary">
                    <span>Response time</span>
                    <span className="text-success font-medium">{dashboardStats.responseTime}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                    <span>No-show rate</span>
                    <span className={cn('font-medium', dashboardStats.noShowRate > 10 ? 'text-warning' : 'text-success')}>
                        {dashboardStats.noShowRate}%
                    </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                    <span>Overdue forms</span>
                    <span className={cn('font-medium', formSubmissions.filter(f => f.status === 'overdue').length > 0 ? 'text-warning' : 'text-success')}>
                        {formSubmissions.filter(f => f.status === 'overdue').length}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

// ---- Stat Card ----
function StatCard({ label, value, icon: Icon, trend, trendLabel, delay }: {
    label: string; value: string | number; icon: React.ElementType;
    trend?: 'up' | 'down'; trendLabel?: string; delay: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="glass rounded-2xl p-5 hover:bg-white/[0.06] transition-colors group"
        >
            <div className="flex items-center justify-between mb-3">
                <Icon className="w-5 h-5 text-text-muted group-hover:text-primary-light transition-colors" />
                {trend && (
                    <div className={cn(
                        'flex items-center gap-1 text-xs font-medium',
                        trend === 'up' ? 'text-success' : 'text-error'
                    )}>
                        {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {trendLabel}
                    </div>
                )}
            </div>
            <p className="text-2xl font-bold text-text-primary font-mono">{value}</p>
            <p className="text-xs text-text-muted mt-1">{label}</p>
        </motion.div>
    );
}

// ---- Alert Card ----
function AlertCard({ alert, index }: { alert: Alert; index: number }) {
    const severityConfig = {
        critical: { icon: XCircle, color: 'text-error', bg: 'bg-error/10', border: 'border-error/20' },
        warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
        info: { icon: Activity, color: 'text-primary-light', bg: 'bg-primary/10', border: 'border-primary/20' },
    };
    const config = severityConfig[alert.severity];
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * index }}
            className={cn('glass rounded-xl p-4 border', config.border, 'hover:bg-white/[0.04] transition-colors')}
        >
            <div className="flex gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', config.bg)}>
                    <Icon className={cn('w-4 h-4', config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary">{alert.title}</p>
                    <p className="text-xs text-text-muted mt-1 line-clamp-2">{alert.description}</p>
                    {alert.actionLabel && (
                        <button className={cn('text-xs font-medium mt-2', config.color, 'hover:underline')}>
                            {alert.actionLabel} →
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

// ---- Timeline Event ----
function TimelineEvent({ event, index }: { event: ActivityEvent; index: number }) {
    const iconMap: Record<string, React.ElementType> = {
        booking_confirmed: Calendar,
        booking_completed: CheckCircle2,
        reminder_sent: Clock,
        form_completed: FileText,
        form_overdue: AlertTriangle,
        staff_replied: MessageSquare,
        inventory_updated: Package,
        inventory_alert: AlertTriangle,
        lead_captured: User,
        message_received: MessageSquare,
        automation_triggered: Zap,
    };
    const Icon = iconMap[event.eventType] || Activity;
    const time = new Date(event.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index }}
            className="flex gap-3 py-2.5 group"
        >
            <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center group-hover:border-primary/30 transition-colors">
                    <Icon className="w-3.5 h-3.5 text-text-muted group-hover:text-primary-light transition-colors" />
                </div>
                {index < 5 && <div className="w-px h-full bg-white/[0.04] mt-1.5" />}
            </div>
            <div className="flex-1 min-w-0 pb-2">
                <p className="text-xs text-text-primary leading-relaxed">{event.description}</p>
                <p className="text-[10px] text-text-muted mt-0.5">{time}</p>
            </div>
        </motion.div>
    );
}

// ---- Mini Chart ----
function MiniChart({ data }: { data: number[] }) {
    const max = Math.max(...data);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
        <div className="flex items-end gap-1.5 h-20">
            {data.map((value, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(value / max) * 100}%` }}
                        transition={{ delay: 0.3 + i * 0.05, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                        className={cn(
                            'w-full rounded-t-sm min-h-[4px]',
                            i === new Date().getDay() - 1
                                ? 'bg-gradient-to-t from-primary to-accent-violet'
                                : 'bg-white/[0.08]'
                        )}
                    />
                    <span className="text-[9px] text-text-muted">{days[i]}</span>
                </div>
            ))}
        </div>
    );
}

// ---- Simulation Button ----
function SimulationButton({ onSimulate }: { onSimulate: () => void }) {
    const [simulating, setSimulating] = useState(false);

    const handleClick = () => {
        setSimulating(true);
        onSimulate();
        setTimeout(() => setSimulating(false), 3000);
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClick}
            disabled={simulating}
            className={cn(
                'w-full glass rounded-2xl p-4 flex items-center gap-3 transition-all border hover:border-primary/30',
                simulating ? 'border-primary/40 bg-primary/5' : 'border-white/[0.06]'
            )}
        >
            <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center',
                simulating ? 'bg-primary/20' : 'bg-gradient-to-br from-primary/20 to-accent-violet/20'
            )}>
                {simulating ? (
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                        <Activity className="w-5 h-5 text-primary-light" />
                    </motion.div>
                ) : (
                    <Play className="w-5 h-5 text-primary-light" />
                )}
            </div>
            <div className="text-left">
                <p className="text-sm font-medium text-text-primary">
                    {simulating ? 'Simulating...' : 'Simulate Customer Booking'}
                </p>
                <p className="text-xs text-text-muted">
                    {simulating ? 'Events are being generated' : 'See the entire flow in action'}
                </p>
            </div>
        </motion.button>
    );
}

// ===========================
// MAIN DASHBOARD PAGE
// ===========================
export default function DashboardPage() {
    const [simulationEvents, setSimulationEvents] = useState<string[]>([]);

    const handleSimulate = useCallback(() => {
        const events = [
            '🟢 New lead captured: Demo Customer via website',
            '📅 Booking created: Demo Customer — Consultation at 3 PM',
            '📧 Welcome email sent automatically',
            '📋 Intake form sent to Demo Customer',
            '📦 Inventory reserved: 1 box Gloves, 1 bottle Cleaner',
            '🔔 Alert: Gloves stock now at 11 boxes',
        ];
        events.forEach((event, i) => {
            setTimeout(() => {
                setSimulationEvents(prev => [event, ...prev]);
            }, (i + 1) * 500);
        });
        setTimeout(() => setSimulationEvents([]), 8000);
    }, []);

    const todayEvents = activityEvents
        .filter(e => e.createdAt.startsWith('2026-02-12'))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const activeAlerts = alerts.filter(a => !a.isRead);
    const todayBookings = bookings.filter(b => b.scheduledAt.startsWith('2026-02-12'));

    return (
        <div className="space-y-6">
            {/* Status Bar */}
            <StatusBar />

            {/* Simulation Toast */}
            {simulationEvents.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass rounded-2xl p-4 border border-primary/20 space-y-2"
                >
                    <p className="text-xs font-medium text-primary-light uppercase tracking-wider">Simulation Active</p>
                    {simulationEvents.map((event, i) => (
                        <motion.p
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-sm text-text-primary"
                        >
                            {event}
                        </motion.p>
                    ))}
                </motion.div>
            )}

            {/* Stat Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Today's Bookings" value={dashboardStats.todayBookings} icon={Calendar} trend="up" trendLabel="+2" delay={0.1} />
                <StatCard label="Unread Messages" value={dashboardStats.unreadMessages} icon={MessageSquare} delay={0.15} />
                <StatCard label="Pending Forms" value={dashboardStats.pendingForms} icon={FileText} trend="down" trendLabel="-1" delay={0.2} />
                <StatCard label="Revenue Today" value={`$${dashboardStats.revenueToday}`} icon={TrendingUp} trend="up" trendLabel="+18%" delay={0.25} />
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-12 gap-5">
                {/* Left — Timeline */}
                <div className="col-span-12 lg:col-span-3">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="glass rounded-2xl p-5"
                    >
                        <h2 className="text-sm font-semibold text-text-primary mb-4">Today&apos;s Timeline</h2>
                        <div className="space-y-0">
                            {todayEvents.slice(0, 6).map((event, index) => (
                                <TimelineEvent key={event.id} event={event} index={index} />
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Center — Alerts + Health */}
                <div className="col-span-12 lg:col-span-5 space-y-5">
                    {/* Health Score */}
                    <HealthScore score={dashboardStats.healthScore} />

                    {/* Active Alerts */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="glass rounded-2xl p-5"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-text-primary">Critical Alerts</h2>
                            <span className="text-xs text-text-muted">{activeAlerts.length} active</span>
                        </div>
                        <div className="space-y-3">
                            {activeAlerts.map((alert, index) => (
                                <AlertCard key={alert.id} alert={alert} index={index} />
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Right — Bookings + Chart + Simulate */}
                <div className="col-span-12 lg:col-span-4 space-y-5">
                    {/* Weekly Bookings Chart */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="glass rounded-2xl p-5"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-text-primary">This Week</h2>
                            <span className="text-xs text-text-muted">{dashboardStats.bookingsThisWeek.reduce((a, b) => a + b, 0)} bookings</span>
                        </div>
                        <MiniChart data={dashboardStats.bookingsThisWeek} />
                    </motion.div>

                    {/* Today's Bookings List */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="glass rounded-2xl p-5"
                    >
                        <h2 className="text-sm font-semibold text-text-primary mb-4">Today&apos;s Bookings</h2>
                        <div className="space-y-3">
                            {todayBookings.map((booking) => (
                                <div key={booking.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent-violet/20 flex items-center justify-center">
                                        <span className="text-xs font-semibold text-primary-light">
                                            {booking.contactName.split(' ').map(n => n[0]).join('')}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-text-primary truncate">{booking.contactName}</p>
                                        <p className="text-xs text-text-muted">{booking.service}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-medium text-text-primary font-mono">
                                            {new Date(booking.scheduledAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                        </p>
                                        <span className={cn(
                                            'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                                            booking.status === 'confirmed' ? 'bg-success/10 text-success' :
                                                booking.status === 'pending' ? 'bg-warning/10 text-warning' :
                                                    'bg-white/[0.06] text-text-muted'
                                        )}>
                                            {booking.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Simulate */}
                    <SimulationButton onSimulate={handleSimulate} />
                </div>
            </div>
        </div>
    );
}
