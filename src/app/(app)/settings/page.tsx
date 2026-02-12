'use client';

import { motion } from 'framer-motion';
import { Building2, Mail, Bell, Shield, Palette, Globe, CreditCard, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';

const sections = [
    { title: 'Workspace', description: 'Business name, industry, and branding', icon: Building2 },
    { title: 'Communications', description: 'Email and SMS channel settings', icon: Mail },
    { title: 'Notifications', description: 'Alert preferences and thresholds', icon: Bell },
    { title: 'Security', description: 'Authentication and access control', icon: Shield },
    { title: 'Appearance', description: 'Theme, colors, and layout preferences', icon: Palette },
    { title: 'Integrations', description: 'Connected services and APIs', icon: Globe },
    { title: 'Billing', description: 'Plan, usage, and payment methods', icon: CreditCard },
    { title: 'Team', description: 'Roles, permissions, and invitations', icon: Users },
];

export default function SettingsPage() {
    return (
        <AppShell title="Settings" subtitle="Workspace configuration">
            <div className="max-w-3xl space-y-3">
                {sections.map((section, i) => {
                    const Icon = section.icon;
                    return (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className="glass rounded-xl p-5 hover:bg-white/[0.06] transition-all cursor-pointer group flex items-center gap-4"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center group-hover:border-primary/20 transition-colors">
                                <Icon className="w-5 h-5 text-text-muted group-hover:text-primary-light transition-colors" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-text-primary">{section.title}</h3>
                                <p className="text-xs text-text-muted mt-0.5">{section.description}</p>
                            </div>
                            <div className="text-text-muted group-hover:text-text-secondary transition-colors text-sm">→</div>
                        </motion.div>
                    );
                })}
            </div>
        </AppShell>
    );
}
