'use client';

import { motion } from 'framer-motion';
import { User, Calendar, CheckCircle2, Clock, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { staffMembers } from '@/lib/mock-data';

const statusConfig = {
    active: { label: 'Active', color: 'bg-success' },
    away: { label: 'Away', color: 'bg-warning' },
    offline: { label: 'Offline', color: 'bg-text-muted' },
};

export default function StaffPage() {
    return (
        <AppShell title="Staff" subtitle={`${staffMembers.length} team members`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {staffMembers.map((member, i) => {
                    const status = statusConfig[member.status];
                    return (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="glass rounded-2xl p-6 hover:bg-white/[0.06] transition-all cursor-pointer group"
                        >
                            <div className="flex items-start gap-4">
                                <div className="relative">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center">
                                        <span className="text-lg font-bold text-primary-light">
                                            {member.name.split(' ').map(n => n[0]).join('')}
                                        </span>
                                    </div>
                                    <div className={cn('absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-[#0a0a0f]', status.color)} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-sm font-semibold text-text-primary">{member.name}</h3>
                                    <p className="text-xs text-text-secondary mt-0.5">{member.role}</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        <Mail className="w-3 h-3 text-text-muted" />
                                        <p className="text-[11px] text-text-muted">{member.email}</p>
                                    </div>
                                </div>
                                <span className={cn('text-[10px] font-medium px-2 py-1 rounded-full', `${status.color}/10`, member.status === 'active' ? 'text-success' : member.status === 'away' ? 'text-warning' : 'text-text-muted')}>
                                    {status.label}
                                </span>
                            </div>

                            <div className="mt-5 pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-text-muted" />
                                    <div>
                                        <p className="text-lg font-bold text-text-primary font-mono">{member.todayBookings}</p>
                                        <p className="text-[10px] text-text-muted">Today&apos;s bookings</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-text-muted" />
                                    <div>
                                        <p className="text-lg font-bold text-text-primary font-mono">{member.completedToday}</p>
                                        <p className="text-[10px] text-text-muted">Completed</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </AppShell>
    );
}
