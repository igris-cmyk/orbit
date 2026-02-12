'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Zap, User, Mail, Calendar, FileText, Bell, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';

const automationSteps = [
    { id: 1, title: 'New Contact', description: 'Lead enters through booking page, form, or referral', icon: User, color: 'from-success/20 to-success/5' },
    { id: 2, title: 'Welcome Message', description: 'Automated email or SMS sent within 30 seconds', icon: Mail, color: 'from-accent-blue/20 to-accent-blue/5' },
    { id: 3, title: 'Booking Created', description: 'Service scheduled and staff assigned automatically', icon: Calendar, color: 'from-primary/20 to-accent-violet/5' },
    { id: 4, title: 'Forms Sent', description: 'Intake forms dispatched based on service type', icon: FileText, color: 'from-accent-violet/20 to-accent-violet/5' },
    { id: 5, title: 'Reminders', description: '24hr and 2hr appointment reminders', icon: Bell, color: 'from-warning/20 to-warning/5' },
    { id: 6, title: 'Service Complete', description: 'Feedback survey sent, inventory deducted', icon: CheckCircle2, color: 'from-success/20 to-success/5' },
];

function FlowNode({ step, index }: { step: typeof automationSteps[0]; index: number }) {
    const Icon = step.icon;
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1, duration: 0.5 }}
            className="flex items-center gap-4"
        >
            <div className="glass rounded-2xl p-5 flex-1 hover:bg-white/[0.06] transition-all group cursor-pointer">
                <div className="flex items-center gap-4">
                    <div className={cn(
                        'w-12 h-12 rounded-xl bg-gradient-to-br border border-white/[0.08] flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform',
                        step.color
                    )}>
                        <Icon className="w-6 h-6 text-text-primary" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-text-muted">Step {step.id}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-text-primary mt-0.5">{step.title}</h3>
                        <p className="text-xs text-text-muted mt-0.5">{step.description}</p>
                    </div>
                </div>
            </div>
            {index < automationSteps.length - 1 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                >
                    <ArrowRight className="w-5 h-5 text-text-muted flex-shrink-0" />
                </motion.div>
            )}
        </motion.div>
    );
}

export default function AutomationsPage() {
    return (
        <AppShell title="Automations" subtitle="Workflow visualization">
            <div className="space-y-8">
                {/* Header card */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass rounded-2xl p-6 border border-primary/10"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent-violet/20 flex items-center justify-center">
                            <Zap className="w-5 h-5 text-primary-light" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-text-primary">Customer Journey Flow</h2>
                            <p className="text-xs text-text-secondary">From first contact to completed service — fully automated</p>
                        </div>
                    </div>
                </motion.div>

                {/* Flow Diagram */}
                <div className="space-y-3">
                    {automationSteps.map((step, index) => (
                        <FlowNode key={step.id} step={step} index={index} />
                    ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Active Automations', value: '6', sublabel: 'All running' },
                        { label: 'Messages Sent Today', value: '14', sublabel: 'Via email + SMS' },
                        { label: 'Avg. Response Time', value: '< 1s', sublabel: 'For automated flows' },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 + i * 0.05 }}
                            className="glass rounded-2xl p-5"
                        >
                            <p className="text-2xl font-bold text-text-primary font-mono">{stat.value}</p>
                            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
                            <p className="text-[10px] text-text-muted">{stat.sublabel}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </AppShell>
    );
}
