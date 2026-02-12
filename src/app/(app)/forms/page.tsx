'use client';

import { motion } from 'framer-motion';
import { FileText, CheckCircle2, Clock, AlertTriangle, Send, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { formSubmissions } from '@/lib/mock-data';

const statusConfig = {
    completed: { label: 'Completed', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2 },
    pending: { label: 'Pending', color: 'text-warning', bg: 'bg-warning/10', icon: Clock },
    overdue: { label: 'Overdue', color: 'text-error', bg: 'bg-error/10', icon: AlertTriangle },
};

export default function FormsPage() {
    return (
        <AppShell title="Forms" subtitle={`${formSubmissions.length} submissions`}>
            <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Completed', value: formSubmissions.filter(f => f.status === 'completed').length, color: 'text-success' },
                        { label: 'Pending', value: formSubmissions.filter(f => f.status === 'pending').length, color: 'text-warning' },
                        { label: 'Overdue', value: formSubmissions.filter(f => f.status === 'overdue').length, color: 'text-error' },
                    ].map((stat, i) => (
                        <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-5">
                            <p className={cn('text-2xl font-bold font-mono', stat.color)}>{stat.value}</p>
                            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Form Submissions Table */}
                <div className="glass rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-text-primary">All Submissions</h2>
                        <button className="text-xs font-medium text-primary-light hover:text-primary transition-colors">+ New Form Template</button>
                    </div>
                    <div className="divide-y divide-white/[0.04]">
                        {formSubmissions.map((form, i) => {
                            const config = statusConfig[form.status];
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
                                        <p className="text-sm font-medium text-text-primary">{form.templateName}</p>
                                        <p className="text-xs text-text-muted mt-0.5">{form.contactName}</p>
                                    </div>
                                    <span className={cn('text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                        <StatusIcon className="w-3 h-3" />
                                        {config.label}
                                    </span>
                                    <div className="text-right text-xs text-text-muted min-w-[100px]">
                                        {form.submittedAt
                                            ? new Date(form.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
                                            : `Due ${new Date(form.dueAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                                    </div>
                                    <div className="flex gap-1">
                                        {form.status === 'overdue' && (
                                            <button className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors" title="Send reminder">
                                                <Send className="w-3.5 h-3.5 text-text-muted" />
                                            </button>
                                        )}
                                        <button className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors" title="View">
                                            <Eye className="w-3.5 h-3.5 text-text-muted" />
                                        </button>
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
