'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, CheckCircle2, Clock, AlertTriangle, Send, Eye, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { getFormTemplates } from '@/app/actions/forms';
import { useIntelligence } from '@/context/intelligence-context';

interface FormItem {
    id: string;
    name: string;
    type: string;
    submissions: number;
    lastUsed: string;
    status: 'active' | 'pending' | 'overdue';
}

const mockTemplates: FormItem[] = [
    { id: 'ft1', name: 'Service Intake Form', type: 'Public', submissions: 12, lastUsed: new Date().toISOString(), status: 'active' },
    { id: 'ft2', name: 'Customer Feedback Survey', type: 'Post-Service', submissions: 45, lastUsed: new Date().toISOString(), status: 'active' },
    { id: 'ft3', name: 'Maintenance Safety Checklist', type: 'Internal', submissions: 8, lastUsed: new Date().toISOString(), status: 'pending' },
    { id: 'ft4', name: 'Employee Onboarding', type: 'HR', submissions: 3, lastUsed: new Date().toISOString(), status: 'active' },
];

const statusConfig = {
    active: { label: 'Active', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2 },
    pending: { label: 'Pending', color: 'text-warning', bg: 'bg-warning/10', icon: Clock },
    overdue: { label: 'Overdue', color: 'text-error', bg: 'bg-error/10', icon: AlertTriangle },
};

export default function FormsPage() {
    const [forms, setForms] = useState<FormItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isDemoMode } = useIntelligence();

    useEffect(() => {
        async function load() {
            setIsLoading(true);
            if (isDemoMode) {
                // Determine mock data
                setForms(mockTemplates);
            } else {
                try {
                    const data = await getFormTemplates();
                    setForms(data as any);
                } catch (e) {
                    console.error("Failed to load forms", e);
                }
            }
            setIsLoading(false);
        }
        load();
    }, [isDemoMode]);

    if (isLoading) {
        return (
            <AppShell title="Forms" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell title="Forms" subtitle={`${forms.length} templates`}>
            <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Active', value: forms.length, color: 'text-success' },
                        { label: 'Submissions', value: forms.reduce((s, f) => s + f.submissions, 0), color: 'text-warning' },
                        { label: 'Templates', value: forms.length, color: 'text-primary' },
                    ].map((stat, i) => (
                        <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-5">
                            <p className={cn('text-2xl font-bold font-mono', stat.color)}>{stat.value}</p>
                            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Forms Table */}
                <div className="glass rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-text-primary">All Templates</h2>
                        <button className="text-xs font-medium text-primary-light hover:text-primary transition-colors">+ New Template</button>
                    </div>
                    <div className="divide-y divide-white/[0.04]">
                        {forms.map((form, i) => {
                            const config = statusConfig[form.status] || statusConfig.active;
                            const StatusIcon = config.icon;
                            return (
                                <motion.div
                                    key={form.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="px-5 py-4 flex items-center gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                                        <FileText className="w-5 h-5 text-text-muted" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-text-primary">{form.name}</p>
                                        <p className="text-xs text-text-muted mt-0.5">{form.type} · {form.submissions} submissions</p>
                                    </div>
                                    <span className={cn('text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                        <StatusIcon className="w-3 h-3" />
                                        {config.label}
                                    </span>
                                    <div className="text-right text-xs text-text-muted min-w-[100px]">
                                        Last used: {new Date(form.lastUsed).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                    <div className="flex gap-1">
                                        <button className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors" title="View Submissions">
                                            <Eye className="w-3.5 h-3.5 text-text-muted" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                        {forms.length === 0 && (
                            <div className="p-12 text-center text-text-muted italic text-sm">
                                No form templates found.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
