'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Calendar, CheckCircle2, Clock, Mail, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { getStaff } from '@/app/actions/staff';
import { useIntelligence } from '@/context/intelligence-context';
import { staffMembers as demoStaff } from '@/lib/mock-data';

interface StaffMember {
    id: string;
    name: string;
    role: string;
    status: string;
    avatar: string | null;
    email: string | null;
    services: string[];
}

const statusConfig = {
    active: { label: 'Active', color: 'bg-success' },
    away: { label: 'Away', color: 'bg-warning' },
    offline: { label: 'Offline', color: 'bg-text-muted' },
};

export default function StaffPage() {
    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isDemoMode } = useIntelligence();

    useEffect(() => {
        async function load() {
            if (isDemoMode) {
                setStaffList(demoStaff.map(s => ({
                    ...s,
                    avatar: null,
                    services: [],
                })) as any);
                setIsLoading(false);
                return;
            }
            const data = await getStaff();
            setStaffList(data as any);
            setIsLoading(false);
        }
        load();
    }, [isDemoMode]);

    if (isLoading) {
        return (
            <AppShell title="Staff" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell title="Staff" subtitle={`${staffList.length} team members`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {staffList.map((member, i) => {
                    const statusKey = (member.status as keyof typeof statusConfig) || 'active';
                    const status = statusConfig[statusKey];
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
                                        {member.avatar ? (
                                            <img src={member.avatar} alt={member.name} className="w-full h-full rounded-2xl object-cover" />
                                        ) : (
                                            <span className="text-lg font-bold text-primary-light">
                                                {member.name.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        )}
                                    </div>
                                    <div className={cn('absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-[#0a0a0f]', status.color)} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-sm font-semibold text-text-primary">{member.name}</h3>
                                    <p className="text-xs text-text-secondary mt-0.5">{member.role}</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        <Mail className="w-3 h-3 text-text-muted" />
                                        <p className="text-[11px] text-text-muted truncate max-w-[150px]">{member.email}</p>
                                    </div>
                                </div>
                                <span className={cn('text-[10px] font-medium px-2 py-1 rounded-full', `${status.color}/10`, member.status === 'active' ? 'text-success' : member.status === 'away' ? 'text-warning' : 'text-text-muted')}>
                                    {status.label}
                                </span>
                            </div>

                            <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                                <div className="flex flex-wrap gap-1.5">
                                    {member.services.slice(0, 3).map(s => (
                                        <span key={s} className="text-[9px] px-2 py-0.5 rounded-md bg-white/[0.04] text-text-muted border border-white/[0.04]">
                                            {s}
                                        </span>
                                    ))}
                                    {member.services.length > 3 && (
                                        <span className="text-[9px] px-2 py-0.5 rounded-md bg-white/[0.04] text-text-muted">
                                            +{member.services.length - 3} more
                                        </span>
                                    )}
                                </div>
                                <button className="text-[10px] font-medium text-primary-light hover:underline">
                                    View Schedule
                                </button>
                            </div>
                        </motion.div>
                    );
                })}

                {staffList.length === 0 && (
                    <div className="col-span-full glass rounded-2xl p-12 text-center text-text-muted italic text-sm">
                        No team members found. Start by adding your first staff member.
                    </div>
                )}
            </div>
        </AppShell>
    );
}
