'use client';

import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, DollarSign, User, MapPin, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { bookings } from '@/lib/mock-data';

const statusConfig = {
    confirmed: { label: 'Confirmed', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2 },
    pending: { label: 'Pending', color: 'text-warning', bg: 'bg-warning/10', icon: AlertCircle },
    completed: { label: 'Completed', color: 'text-primary-light', bg: 'bg-primary/10', icon: CheckCircle2 },
    'no-show': { label: 'No Show', color: 'text-error', bg: 'bg-error/10', icon: XCircle },
    cancelled: { label: 'Cancelled', color: 'text-text-muted', bg: 'bg-white/[0.06]', icon: XCircle },
};

export default function BookingsPage() {
    const todayBookings = bookings.filter(b => b.scheduledAt.startsWith('2026-02-12'));
    const pastBookings = bookings.filter(b => !b.scheduledAt.startsWith('2026-02-12'));

    return (
        <AppShell title="Bookings" subtitle={`${bookings.length} total · ${todayBookings.length} today`}>
            <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Today', value: todayBookings.length, icon: CalendarIcon, color: 'from-primary/20 to-accent-violet/20' },
                        { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, icon: CheckCircle2, color: 'from-success/20 to-success/5' },
                        { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: Clock, color: 'from-warning/20 to-warning/5' },
                        { label: 'Revenue', value: `$${bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.price, 0)}`, icon: DollarSign, color: 'from-primary/20 to-accent-violet/20' },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="glass rounded-2xl p-5"
                        >
                            <stat.icon className="w-5 h-5 text-text-muted mb-3" />
                            <p className="text-2xl font-bold text-text-primary font-mono">{stat.value}</p>
                            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Today's Bookings */}
                <div>
                    <h2 className="text-sm font-semibold text-text-primary mb-4">Today</h2>
                    <div className="space-y-3">
                        {todayBookings.map((booking, i) => {
                            const config = statusConfig[booking.status];
                            const StatusIcon = config.icon;
                            return (
                                <motion.div
                                    key={booking.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="glass rounded-xl p-5 hover:bg-white/[0.06] transition-colors group cursor-pointer"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent-violet/20 flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-primary-light">
                                                {booking.contactName.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-semibold text-text-primary">{booking.contactName}</p>
                                                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {config.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-text-secondary mt-0.5">{booking.service}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-sm font-mono font-medium text-text-primary">
                                                {new Date(booking.scheduledAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                            </p>
                                            <div className="flex items-center gap-2 text-xs text-text-muted mt-0.5">
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{booking.duration}min</span>
                                                <span className="flex items-center gap-1"><User className="w-3 h-3" />{booking.staffName}</span>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-sm font-mono font-semibold text-text-primary">${booking.price}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Past Bookings */}
                <div>
                    <h2 className="text-sm font-semibold text-text-primary mb-4">Previous</h2>
                    <div className="space-y-3">
                        {pastBookings.map((booking, i) => {
                            const config = statusConfig[booking.status];
                            const StatusIcon = config.icon;
                            return (
                                <motion.div
                                    key={booking.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 + i * 0.05 }}
                                    className="glass rounded-xl p-5 opacity-70 hover:opacity-100 transition-all cursor-pointer"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-text-muted">
                                                {booking.contactName.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium text-text-secondary">{booking.contactName}</p>
                                                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {config.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-text-muted mt-0.5">{booking.service} · {booking.staffName}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-text-muted">
                                                {new Date(booking.scheduledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </p>
                                            <p className="text-sm font-mono text-text-secondary">${booking.price}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
