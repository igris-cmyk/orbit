'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, XCircle, Bell, Activity, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { alerts } from '@/lib/mock-data';

const severityConfig = {
    critical: { icon: XCircle, color: 'text-error', bg: 'bg-error/10', border: 'border-error/20', label: 'Critical' },
    warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20', label: 'Warning' },
    info: { icon: Activity, color: 'text-primary-light', bg: 'bg-primary/10', border: 'border-primary/20', label: 'Info' },
};

export default function AlertsPage() {
    const unread = alerts.filter(a => !a.isRead);
    const read = alerts.filter(a => a.isRead);

    return (
        <AppShell title="Alerts" subtitle={`${unread.length} unread`}>
            <div className="space-y-6">
                {/* Active Alerts */}
                <div>
                    <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Bell className="w-4 h-4 text-warning" />
                        Active Alerts
                        <span className="text-xs font-mono text-text-muted">({unread.length})</span>
                    </h2>
                    <div className="space-y-3">
                        {unread.map((alert, i) => {
                            const config = severityConfig[alert.severity];
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={alert.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className={cn('glass rounded-xl p-5 border', config.border, 'hover:bg-white/[0.04] transition-colors cursor-pointer')}
                                >
                                    <div className="flex gap-4">
                                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', config.bg)}>
                                            <Icon className={cn('w-5 h-5', config.color)} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-semibold text-text-primary">{alert.title}</p>
                                                <span className={cn('text-[9px] font-bold uppercase px-2 py-0.5 rounded-full', config.bg, config.color)}>{config.label}</span>
                                            </div>
                                            <p className="text-xs text-text-secondary leading-relaxed">{alert.description}</p>
                                            <div className="flex items-center gap-3 mt-3">
                                                {alert.actionLabel && (
                                                    <button className={cn('text-xs font-medium px-3 py-1.5 rounded-lg', config.bg, config.color, 'hover:opacity-80 transition-opacity')}>
                                                        {alert.actionLabel}
                                                    </button>
                                                )}
                                                <button className="text-xs text-text-muted hover:text-text-secondary transition-colors">Dismiss</button>
                                                <span className="text-[10px] text-text-muted ml-auto">
                                                    {new Date(alert.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Resolved */}
                {read.length > 0 && (
                    <div>
                        <h2 className="text-sm font-semibold text-text-muted mb-4 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            Resolved
                        </h2>
                        <div className="space-y-3">
                            {read.map((alert, i) => {
                                const config = severityConfig[alert.severity];
                                const Icon = config.icon;
                                return (
                                    <motion.div
                                        key={alert.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 + i * 0.05 }}
                                        className="glass rounded-xl p-5 opacity-50 hover:opacity-80 transition-all cursor-pointer"
                                    >
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                                                <Icon className="w-5 h-5 text-text-muted" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-text-secondary">{alert.title}</p>
                                                <p className="text-xs text-text-muted mt-1">{alert.description}</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
