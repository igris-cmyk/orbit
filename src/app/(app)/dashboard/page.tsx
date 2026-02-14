'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback, useEffect } from 'react';
import {
    CheckCircle2, AlertTriangle, XCircle, Clock, Calendar,
    MessageSquare, FileText, Package, TrendingUp, TrendingDown,
    Play, ArrowUpRight, ArrowDownRight, Activity, Zap, User,
    Shield, Sparkles, AlertOctagon, RefreshCw, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    type Alert, type ActivityEvent, type DashboardStats, type InventoryItem
} from '@/lib/mock-data';
import { getDashboardData } from '@/app/actions/dashboard';

// ==========================================
// 1. SYSTEM STATUS BAR (Top)
// ==========================================
function SystemStatusBar({ alerts }: { alerts: Alert[] }) {
    const criticalCount = alerts.filter(a => a.severity === 'critical' && !a.isRead).length;
    const warningCount = alerts.filter(a => a.severity === 'warning' && !a.isRead).length;
    const isAllGood = criticalCount === 0 && warningCount === 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'w-full rounded-xl px-4 py-3 flex items-center justify-between shadow-sm border backdrop-blur-md transition-all duration-500',
                isAllGood
                    ? 'bg-emerald-500/5 border-emerald-500/10'
                    : 'bg-amber-500/5 border-amber-500/10'
            )}
        >
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        'w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]',
                        isAllGood ? 'bg-emerald-500 text-emerald-500' : 'bg-amber-500 text-amber-500'
                    )} />
                    <span className={cn(
                        'text-sm font-semibold tracking-tight',
                        isAllGood ? 'text-emerald-500' : 'text-amber-500'
                    )}>
                        {isAllGood ? 'ALL SYSTEMS OPERATIONAL' : 'ATTENTION REQUIRED'}
                    </span>
                </div>
                {!isAllGood && (
                    <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-white/5">
                        {criticalCount > 0 && (
                            <span className="flex items-center gap-1.5 text-xs font-medium text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full">
                                {criticalCount} critical
                            </span>
                        )}
                        {warningCount > 0 && (
                            <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                                {warningCount} warnings
                            </span>
                        )}
                    </div>
                )}
            </div>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-mono text-text-muted uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
                Live Stream Active
            </div>
        </motion.div>
    );
}

// ==========================================
// 2. TIMELINE (Left Column)
// ==========================================
function TimelineItem({ event, index }: { event: ActivityEvent; index: number }) {
    const iconMap: Record<string, any> = {
        booking_confirmed: Calendar,
        booking_completed: CheckCircle2,
        reminder_sent: Clock,
        form_completed: FileText,
        form_overdue: AlertTriangle,
        staff_replied: MessageSquare,
        inventory_updated: Package,
        inventory_alert: AlertOctagon,
        lead_captured: User,
        message_received: MessageSquare,
        automation_triggered: Zap,
    };
    const Icon = iconMap[event.eventType] || Activity;
    const time = new Date(event.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="group flex gap-3 relative pb-6 last:pb-0"
        >
            <div className="absolute left-[15px] top-8 bottom-0 w-px bg-white/[0.04] group-last:hidden" />

            <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 border transition-all duration-300',
                index === 0 ? 'bg-primary/20 border-primary/30 shadow-[0_0_12px_rgba(99,102,241,0.2)]' : 'bg-white/[0.02] border-white/[0.06]'
            )}>
                <Icon className={cn(
                    'w-3.5 h-3.5 transition-colors',
                    index === 0 ? 'text-primary-light' : 'text-text-muted group-hover:text-text-secondary'
                )} />
            </div>

            <div className="pt-1 flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                    <p className={cn(
                        'text-sm font-medium leading-none transition-colors',
                        index === 0 ? 'text-text-primary' : 'text-text-secondary'
                    )}>
                        {event.description}
                    </p>
                    <span className="text-[10px] font-mono text-text-muted whitespace-nowrap">{time}</span>
                </div>
                {/* Optional context badge could go here */}
            </div>
        </motion.div>
    );
}

function OperationalTimeline({ events }: { events: ActivityEvent[] }) {
    return (
        <div className="glass rounded-2xl p-5 h-full flex flex-col">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-5 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Today's Timeline
            </h3>
            <div className="flex-1 overflow-hidden relative">
                {/* Fade out bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[var(--glass-bg)] to-transparent z-10 pointer-events-none" />
                <div className="h-full overflow-y-auto pr-2 no-scrollbar pl-1">
                    <AnimatePresence initial={false} mode='popLayout'>
                        {events.slice(0, 12).map((event, i) => (
                            <TimelineItem key={event.id} event={event} index={i} />
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

// ==========================================
// 3. BUSINESS HEALTH (Center Hero)
// ==========================================
function BusinessHealthHero({ score, trend }: { score: number; trend: number }) {
    const circumference = 2 * Math.PI * 64;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    // Dynamic color based on score
    const getColor = (s: number) => {
        if (s >= 80) return '#10b981'; // Emerald
        if (s >= 60) return '#f59e0b'; // Amber
        return '#ef4444'; // Rose
    };
    const color = getColor(score);

    return (
        <div className="glass hover:bg-white/[0.04] transition-colors rounded-2xl p-6 relative overflow-hidden group">
            {/* Background Glow */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full opacity-20 blur-3xl transition-opacity duration-1000"
                style={{ backgroundColor: color }}
            />

            <div className="flex items-center justify-between relative z-10">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <Shield className="w-4 h-4 text-text-muted" />
                        <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Business Health</span>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-baseline gap-3">
                            <span
                                className="text-5xl font-mono font-bold text-text-primary tracking-tighter text-glow"
                                style={{ textShadow: `0 0 30px ${color}40` }}
                            >
                                {score}
                            </span>
                            <span className="text-lg text-text-muted font-light">/100</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <div className={cn(
                                'flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
                                trend >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                            )}>
                                {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {trend >= 0 ? '+' : ''}{trend} this week
                            </div>
                            <span className="text-xs text-text-muted">Top 10% of peer group</span>
                        </div>
                    </div>
                </div>

                {/* Animated Chart Ring */}
                <div className="relative w-36 h-36 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 140 140">
                        {/* Track */}
                        <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/[0.04]" />
                        {/* Indicator */}
                        <motion.circle
                            cx="70" cy="70" r="64"
                            fill="none"
                            stroke={color}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            animate={{ strokeDashoffset }}
                            transition={{ duration: 1.5, ease: [0.2, 0.8, 0.2, 1] }}
                            className="drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <Activity className="w-8 h-8 text-white/20" />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ==========================================
// 4. INTELLIGENCE CARD (Center)
// ==========================================
function IntelligenceCard() {
    return (
        <div className="glass rounded-2xl p-5 border-l-4 border-l-primary/60 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles className="w-16 h-16 text-primary" />
            </div>

            <div className="flex items-start gap-3 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-primary-light" />
                </div>
                <div>
                    <h4 className="text-sm font-semibold text-text-primary mb-1">Efficiency Insight</h4>
                    <p className="text-sm text-text-secondary leading-relaxed">
                        Response time dropped <span className="text-emerald-400 font-medium">18%</span> this week.
                        Consider adding staff on Mondays to prevent delays.
                    </p>
                    <button className="mt-3 text-xs font-medium text-primary-light hover:text-primary transition-colors flex items-center gap-1">
                        View Analysis <ChevronRight className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </div>
    );
}

// ==========================================
// 5. CRITICAL ALERTS (Right Column)
// ==========================================
function AlertItem({ alert }: { alert: Alert }) {
    const config = {
        critical: { icon: AlertTriangle, bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'hover:border-rose-500/30' },
        warning: { icon: AlertTriangle, bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'hover:border-amber-500/30' },
        info: { icon: Activity, bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'hover:border-blue-500/30' },
    }[alert.severity] || { icon: Activity, bg: 'bg-white/5', text: 'text-text-muted', border: 'hover:border-white/20' };

    const Icon = config.icon;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
                'group p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] transition-all cursor-pointer hover:bg-white/[0.04]',
                config.border
            )}
        >
            <div className="flex gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', config.bg)}>
                    <Icon className={cn('w-4 h-4', config.text)} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary mb-0.5 line-clamp-1 group-hover:text-white transition-colors">
                        {alert.title}
                    </p>
                    <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">
                        {alert.description}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}

// ==========================================
// 6. MAIN DASHBOARD PAGE
// ==========================================
export default function DashboardPage() {
    // --- STATE ---
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [statsTrend, setStatsTrend] = useState(5);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [events, setEvents] = useState<ActivityEvent[]>([]);
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [isSimulating, setIsSimulating] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Load Data
    useEffect(() => {
        async function load() {
            try {
                const data = await getDashboardData();
                if (data.stats) setStats(data.stats);
                if (data.alerts) setAlerts(data.alerts);
                if (data.events) setEvents(data.events);
                // Inventory still mocked for now as we didn't build full inventory API
                // setInventory(data.inventory); 
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, []);

    // --- SIMULATION LOGIC ---
    const runSimulation = useCallback(() => {
        if (isSimulating) return;
        setIsSimulating(true);

        const sequence = [
            {
                delay: 500,
                action: () => {
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-1`, eventType: 'lead_captured',
                        description: 'New lead: "Tech Startup HQ" via Website',
                        entityType: 'contact', entityId: 'c-sim', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                }
            },
            {
                delay: 1500,
                action: () => {
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-2`, eventType: 'booking_confirmed',
                        description: 'Booking Confirmed: Annual Maintenance ($450)',
                        entityType: 'booking', entityId: 'b-sim', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                    setStats(prev => {
                        if (!prev) return null;
                        return {
                            ...prev,
                            todayBookings: prev.todayBookings + 1,
                            revenueToday: prev.revenueToday + 450,
                            healthScore: Math.min(100, prev.healthScore + 2)
                        };
                    });
                    setStatsTrend(prev => prev + 1);
                }
            },
            {
                delay: 2800,
                action: () => {
                    // Reduce inventory
                    setInventory(prev => prev.map(item =>
                        item.id === 'inv1' ? { ...item, currentStock: item.currentStock - 2 } : item
                    ));
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-3`, eventType: 'inventory_updated',
                        description: 'Inventory deducted: 2 Boxes Nitrile Gloves',
                        entityType: 'inventory', entityId: 'inv1', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                }
            },
            {
                delay: 3500,
                action: () => {
                    // Trigger alert
                    const newAlert: Alert = {
                        id: `alert-${Date.now()}`, type: 'inventory', severity: 'warning',
                        title: 'Stock Alert: Nitrile Gloves',
                        description: 'Stock dropped below safe threshold after recent booking.',
                        isRead: false, createdAt: new Date().toISOString(), actionLabel: 'Reorder'
                    };
                    setAlerts(prev => [newAlert, ...prev]);
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-4`, eventType: 'inventory_alert',
                        description: 'System Alert: Glove stock below threshold',
                        entityType: 'alert', entityId: newAlert.id, createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                    setStats(prev => prev ? ({ ...prev, healthScore: prev.healthScore - 1 }) : null); // Slight dip due to risk
                }
            }
        ];

        sequence.forEach(({ delay, action }) => {
            setTimeout(action, delay);
        });

        setTimeout(() => setIsSimulating(false), 4500);
    }, [isSimulating]);

    // Derived states
    const activeAlerts = alerts.filter(a => !a.isRead);

    if (isLoading || !stats) {
        return <div className="min-h-screen flex items-center justify-center text-text-muted">Loading Dashboard...</div>;
    }

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            {/* 1. Header & Status */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Command Center</h1>
                        <p className="text-sm text-text-secondary">Real-time operational oversight</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-text-muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                    </div>
                </div>
                <SystemStatusBar alerts={alerts} />
            </div>

            {/* 2. Main Grid Layout */}
            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-220px)] min-h-[600px]">

                {/* LEFT COLUMN: TIMELINE (3 cols) */}
                <div className="col-span-12 lg:col-span-3 h-full">
                    <OperationalTimeline events={events} />
                </div>

                {/* CENTER COLUMN: HEALTH & DATA (5 cols) */}
                <div className="col-span-12 lg:col-span-5 flex flex-col gap-6 h-full">
                    {/* Hero Health Score */}
                    <BusinessHealthHero score={stats.healthScore} trend={statsTrend} />

                    {/* Insights */}
                    <IntelligenceCard />

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 flex-1">
                        <div className="glass rounded-2xl p-4 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                            <div className="flex justify-between items-start">
                                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-medium text-emerald-400">+12%</span>
                            </div>
                            <div>
                                <p className="text-2xl font-mono font-bold text-text-primary">${stats.revenueToday}</p>
                                <p className="text-xs text-text-muted">Revenue Today</p>
                            </div>
                        </div>
                        <div className="glass rounded-2xl p-4 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                            <div className="flex justify-between items-start">
                                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-medium text-text-muted">Target: 8</span>
                            </div>
                            <div>
                                <p className="text-2xl font-mono font-bold text-text-primary">{stats.todayBookings}</p>
                                <p className="text-xs text-text-muted">Today's Bookings</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: ALERTS & ACTIONS (4 cols) */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 h-full">
                    {/* Simulation Action */}
                    <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={runSimulation}
                        disabled={isSimulating}
                        className={cn(
                            "w-full p-1 rounded-2xl bg-gradient-to-r from-primary to-accent-violet p-[1px] group relative overflow-hidden",
                            isSimulating && "opacity-80"
                        )}
                    >
                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        <div className="bg-[#0f111a] rounded-[15px] p-4 flex items-center justify-between relative z-10 h-full">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                                    isSimulating ? "bg-primary/20" : "bg-white/[0.08] group-hover:bg-primary/20"
                                )}>
                                    {isSimulating ? (
                                        <RefreshCw className="w-6 h-6 text-primary-light animate-spin" />
                                    ) : (
                                        <Play className="w-6 h-6 text-primary-light fill-current" />
                                    )}
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-bold text-white">
                                        {isSimulating ? "Running Simulation..." : "Simulate Live Booking"}
                                    </p>
                                    <p className="text-xs text-text-muted">
                                        Generates leads, sales & alerts
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.button>

                    {/* Critical Alerts Panel */}
                    <div className="glass rounded-2xl p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                                <AlertOctagon className="w-3.5 h-3.5 text-rose-400" /> Action Items
                            </h3>
                            <span className="bg-white/10 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                                {activeAlerts.length}
                            </span>
                        </div>
                        <div className="space-y-2 overflow-y-auto max-h-[400px] pr-1">
                            {activeAlerts.length > 0 ? (
                                <AnimatePresence initial={false} mode="popLayout">
                                    {activeAlerts.map(alert => (
                                        <AlertItem key={alert.id} alert={alert} />
                                    ))}
                                </AnimatePresence>
                            ) : (
                                <div className="h-32 flex flex-col items-center justify-center text-text-muted border border-dashed border-white/10 rounded-xl">
                                    <CheckCircle2 className="w-8 h-8 text-emerald-500/50 mb-2" />
                                    <p className="text-xs">No active alerts</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
