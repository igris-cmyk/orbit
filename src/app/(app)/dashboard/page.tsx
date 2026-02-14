'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
    CheckCircle2, AlertTriangle, Clock, Calendar,
    MessageSquare, FileText, Package, TrendingUp, TrendingDown,
    Activity, Shield, AlertOctagon, User, Zap, Play, RefreshCw, ChevronRight, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { type Alert, type ActivityEvent, type DashboardStats } from '@/lib/mock-data';
import { getDashboardData } from '@/app/actions/dashboard';
import { IntelligenceProvider, useIntelligence } from '@/context/intelligence-context';
import { CopilotPanel } from '@/components/dashboard/copilot-panel';
import { StrategicInsights } from '@/components/dashboard/strategic-insights';
import { InventoryForecast } from '@/components/dashboard/inventory-forecast';
import { ImpactVisualizer } from '@/components/dashboard/impact-visualizer';
import { MorningBriefing } from '@/components/dashboard/morning-briefing';

// ==========================================
// 1. SYSTEM STATUS BAR (Top)
// ==========================================
function SystemStatusBar() {
    const { healthScore, signals } = useIntelligence();
    const isAllGood = healthScore >= 90;
    const criticalCount = signals.filter(s => s.risk === 'high').length;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            layout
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
                        'w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] transition-colors duration-500',
                        isAllGood ? 'bg-emerald-500 text-emerald-500' : 'bg-amber-500 text-amber-500'
                    )} />
                    <span className={cn(
                        'text-sm font-semibold tracking-tight transition-colors duration-500',
                        isAllGood ? 'text-emerald-500' : 'text-amber-500'
                    )}>
                        {isAllGood ? 'ALL SYSTEMS OPERATIONAL' : 'CALIBRATING OPERATIONAL EFFICIENCY'}
                    </span>
                </div>
                {!isAllGood && (
                    <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-white/5">
                        {criticalCount > 0 && (
                            <span className="flex items-center gap-1.5 text-xs font-medium text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full">
                                {criticalCount} attention items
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
        system_report: Shield
    };
    const Icon = iconMap[event.eventType] || Activity;
    const time = new Date(event.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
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
// 3. BUSINESS HEALTH HERO (Center)
// ==========================================
function BusinessHealthHero() {
    const { healthScore } = useIntelligence();
    const circumference = 2 * Math.PI * 64;
    const strokeDashoffset = circumference - (healthScore / 100) * circumference;

    const getColor = (s: number) => {
        if (s >= 90) return '#10b981'; // Emerald
        if (s >= 70) return '#f59e0b'; // Amber
        return '#ef4444'; // Rose
    };
    const color = getColor(healthScore);

    return (
        <div className="glass hover:bg-white/[0.04] transition-colors rounded-2xl p-6 relative overflow-hidden group">
            {/* Background Glow */}
            <motion.div
                animate={{ backgroundColor: color }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full opacity-20 blur-3xl transition-colors duration-1000"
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
                                <CountUp end={healthScore} />
                            </span>
                            <span className="text-lg text-text-muted font-light">/100</span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <div className={cn(
                                'flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full transition-colors duration-500',
                                healthScore >= 90 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                            )}>
                                <TrendingUp className="w-3 h-3" />
                                Top 10%
                            </div>
                            <span className="text-xs text-text-muted">of peer group</span>
                        </div>
                    </div>
                </div>

                {/* Animated Chart Ring */}
                <div className="relative w-36 h-36 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 140 140">
                        <circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/[0.04]" />
                        <motion.circle
                            cx="70" cy="70" r="64"
                            fill="none"
                            stroke={color}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            animate={{ strokeDashoffset, stroke: color }}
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

function CountUp({ end }: { end: number }) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(start + (end - start) * easeOut));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [end]);
    return <>{count}</>;
}

// ==========================================
// 4. MAIN DASHBOARD CONTENT
// ==========================================
function DashboardContent() {
    const { isDemoMode, toggleDemoMode, events: demoEvents, runSimulation, isSimulating } = useIntelligence();
    const [localEvents, setLocalEvents] = useState<ActivityEvent[]>([]);
    const [stats, setStats] = useState<DashboardStats | null>(null);

    // Initial Load
    useEffect(() => {
        async function load() {
            const data = await getDashboardData();
            if (data.events) setLocalEvents(data.events);
            if (data.stats) setStats(data.stats);
        }
        load();
    }, []);

    const events = isDemoMode ? [...demoEvents, ...localEvents].slice(0, 20) : localEvents;

    return (
        <div className="flex flex-col h-full space-y-6 max-w-[1600px] mx-auto pb-6 lg:pb-0">
            {/* 1. Header & Status */}
            <div className="flex-none flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Command Center</h1>
                        <p className="text-sm text-text-secondary">Real-time operational oversight</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-white/[0.03] px-3 py-1.5 rounded-lg border border-white/[0.06]">
                            <span className="text-xs text-text-muted font-medium">Global Demo Mode</span>
                            <button
                                onClick={toggleDemoMode}
                                className={cn(
                                    "w-10 h-5 rounded-full transition-colors relative",
                                    isDemoMode ? "bg-primary" : "bg-white/10"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 left-1 w-3 h-3 rounded-full bg-white transition-transform",
                                    isDemoMode ? "translate-x-5" : "translate-x-0"
                                )} />
                            </button>
                        </div>
                        <span className="text-xs font-mono text-text-muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                        <div className="h-4 w-px bg-white/10" />
                        <MorningBriefing />
                    </div>
                </div>
                <SystemStatusBar />
            </div>

            {/* 2. Main Grid Layout */}
            <div className="flex-1 min-h-0 grid grid-cols-12 gap-6 lg:h-[calc(100vh-14rem)]">

                {/* LEFT COLUMN: TIMELINE (3 cols) */}
                <div className="col-span-12 lg:col-span-3 h-full min-h-[400px] lg:min-h-0">
                    <OperationalTimeline events={events} />
                </div>

                {/* CENTER COLUMN: HEALTH & COPILOT (5 cols) */}
                <div className="col-span-12 lg:col-span-5 flex flex-col gap-6 h-full min-h-[500px] lg:min-h-0">
                    {/* Hero Impact Visualizer */}
                    <div className="flex-none">
                        <ImpactVisualizer />
                    </div>

                    {/* Copilot - Flex grow to fill remaining space */}
                    <div className="flex-1 min-h-0">
                        <CopilotPanel />
                    </div>
                </div>

                {/* RIGHT COLUMN: PREDICTIVE & STATS (4 cols) */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 h-full min-h-[500px] lg:min-h-0">
                    
                    {/* Simulation Action */}
                     <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={runSimulation}
                        disabled={isSimulating}
                        className={cn(
                            "w-full p-1 rounded-2xl bg-gradient-to-r from-primary to-accent-violet p-[1px] group relative overflow-hidden flex-none",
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

                    {/* Predictive Layer */}
                     <div className="flex-none">
                        <StrategicInsights />
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 flex-none">
                        <div className="glass rounded-2xl p-4 flex flex-col justify-between hover:bg-white/[0.04] transition-colors">
                            <div className="flex justify-between items-start">
                                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                    <TrendingUp className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-medium text-emerald-400">+12%</span>
                            </div>
                            <div>
                                <p className="text-2xl font-mono font-bold text-text-primary">$2,840</p>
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
                                <p className="text-2xl font-mono font-bold text-text-primary">12</p>
                                <p className="text-xs text-text-muted">Today's Bookings</p>
                            </div>
                        </div>
                    </div>

                    {/* Standout Component: Inventory Forecast */}
                    <div className="flex-1 min-h-[250px]">
                        <InventoryForecast />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    return (
        <IntelligenceProvider>
            <DashboardContent />
        </IntelligenceProvider>
    );
}
