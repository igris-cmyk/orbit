'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2, Mail, Bell, Shield, Palette, Globe, CreditCard, Users,
    ChevronDown, Sun, Moon, Monitor, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { useTheme } from '@/components/theme-provider';

// ---- Settings Data ----
type SectionId = 'workspace' | 'communications' | 'notifications' | 'security' | 'appearance' | 'integrations' | 'billing' | 'team';

interface Section {
    id: SectionId;
    title: string;
    description: string;
    icon: React.ElementType;
}

const sections: Section[] = [
    { id: 'workspace', title: 'Workspace', description: 'Business name, industry, and branding', icon: Building2 },
    { id: 'communications', title: 'Communications', description: 'Email and SMS channel settings', icon: Mail },
    { id: 'notifications', title: 'Notifications', description: 'Alert preferences and thresholds', icon: Bell },
    { id: 'security', title: 'Security', description: 'Authentication and access control', icon: Shield },
    { id: 'appearance', title: 'Appearance', description: 'Theme, colors, and layout preferences', icon: Palette },
    { id: 'integrations', title: 'Integrations', description: 'Connected services and APIs', icon: Globe },
    { id: 'billing', title: 'Billing', description: 'Plan, usage, and payment methods', icon: CreditCard },
    { id: 'team', title: 'Team', description: 'Roles, permissions, and invitations', icon: Users },
];

// ---- Reusable Components ----
function SettingsInput({ label, value, placeholder, type = 'text' }: { label: string; value: string; placeholder: string; type?: string }) {
    const [val, setVal] = useState(value);
    return (
        <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">{label}</label>
            <input
                type={type}
                value={val}
                onChange={e => setVal(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors"
                style={{ backgroundColor: '#12121e' }}
            />
        </div>
    );
}

function SettingsToggle({ label, description, defaultOn = false }: { label: string; description?: string; defaultOn?: boolean }) {
    const [on, setOn] = useState(defaultOn);
    return (
        <div className="flex items-center justify-between py-2">
            <div>
                <p className="text-sm text-text-primary">{label}</p>
                {description && <p className="text-[11px] text-text-muted mt-0.5">{description}</p>}
            </div>
            <button
                onClick={() => setOn(!on)}
                className={cn(
                    'w-11 h-6 rounded-full flex items-center p-0.5 transition-all duration-200',
                    on ? 'bg-primary' : 'bg-white/[0.1]'
                )}
            >
                <motion.div
                    className="w-5 h-5 bg-white rounded-full shadow-md"
                    animate={{ x: on ? 20 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
            </button>
        </div>
    );
}

function SettingsSelect({ label, options, defaultValue }: { label: string; options: string[]; defaultValue: string }) {
    const [val, setVal] = useState(defaultValue);
    return (
        <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">{label}</label>
            <select
                value={val}
                onChange={e => setVal(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-text-primary bg-input-bg border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors"
                style={{ backgroundColor: 'var(--input-bg)' }}
            >
                {options.map(opt => (
                    <option key={opt} value={opt} style={{ backgroundColor: 'var(--input-bg)', color: 'var(--text-primary)' }}>{opt}</option>
                ))}
            </select>
        </div>
    );
}

function SaveButton() {
    const [saved, setSaved] = useState(false);
    return (
        <button
            onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
            className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all mt-4',
                saved
                    ? 'bg-success/20 text-success border border-success/30'
                    : 'bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 shadow-glow'
            )}
        >
            {saved ? <><Check className="w-4 h-4" /> Saved</> : 'Save Changes'}
        </button>
    );
}

// ---- Section Content ----
function SectionContent({ id }: { id: SectionId }) {
    switch (id) {
        case 'workspace':
            return (
                <div className="space-y-4">
                    <SettingsInput label="Business Name" value="Orbit Demo" placeholder="Your business name" />
                    <SettingsSelect label="Industry" options={['Cleaning Services', 'HVAC & Plumbing', 'Wellness & Spa', 'Landscaping', 'General Services']} defaultValue="Cleaning Services" />
                    <SettingsInput label="Business Address" value="" placeholder="123 Main St, City, State" />
                    <SettingsInput label="Website" value="" placeholder="https://yourbusiness.com" type="url" />
                    <SaveButton />
                </div>
            );
        case 'communications':
            return (
                <div className="space-y-4">
                    <SettingsInput label="Business Email" value="hello@orbitdemo.com" placeholder="hello@yourbusiness.com" type="email" />
                    <SettingsInput label="Business Phone" value="+1 (555) 123-4567" placeholder="+1 (555) 000-0000" type="tel" />
                    <SettingsToggle label="Enable SMS notifications" description="Send booking confirmations and reminders via SMS" defaultOn={true} />
                    <SettingsToggle label="Enable email notifications" description="Send booking confirmations and follow-ups via email" defaultOn={true} />
                    <SettingsSelect label="Default Reply Channel" options={['Email', 'SMS', 'Auto-detect']} defaultValue="Auto-detect" />
                    <SaveButton />
                </div>
            );
        case 'notifications':
            return (
                <div className="space-y-4">
                    <SettingsToggle label="Critical alerts" description="Inventory depletion, system errors" defaultOn={true} />
                    <SettingsToggle label="Warning alerts" description="Low stock, overdue forms" defaultOn={true} />
                    <SettingsToggle label="Info alerts" description="New messages, completed bookings" defaultOn={false} />
                    <SettingsToggle label="Desktop notifications" description="Show browser push notifications" defaultOn={true} />
                    <SettingsSelect label="Alert Digest Frequency" options={['Real-time', 'Every hour', 'Daily summary']} defaultValue="Real-time" />
                    <SettingsInput label="Inventory Alert Threshold" value="15" placeholder="Units remaining" type="number" />
                    <SaveButton />
                </div>
            );
        case 'security':
            return (
                <div className="space-y-4">
                    <SettingsInput label="Current Password" value="" placeholder="••••••••" type="password" />
                    <SettingsInput label="New Password" value="" placeholder="Enter new password" type="password" />
                    <SettingsInput label="Confirm Password" value="" placeholder="Confirm new password" type="password" />
                    <div className="h-px bg-white/[0.06] my-2" />
                    <SettingsToggle label="Two-factor authentication" description="Require code from authenticator app" defaultOn={false} />
                    <SettingsToggle label="Session timeout" description="Auto logout after 30 minutes of inactivity" defaultOn={true} />
                    <SettingsSelect label="Session Duration" options={['15 minutes', '30 minutes', '1 hour', '4 hours', '8 hours']} defaultValue="30 minutes" />
                    <SaveButton />
                </div>
            );
        case 'appearance':
            return (
                <div className="space-y-5">
                    <ThemePicker />
                    <SettingsSelect label="Accent Color" options={['Violet (Default)', 'Blue', 'Emerald', 'Rose', 'Amber']} defaultValue="Violet (Default)" />
                    <SettingsSelect label="Font Size" options={['Small', 'Medium (Default)', 'Large']} defaultValue="Medium (Default)" />
                    <SettingsToggle label="Animations" description="Enable motion and transitions throughout the app" defaultOn={true} />
                    <SettingsToggle label="Compact mode" description="Reduce spacing for denser layouts" defaultOn={false} />
                    <SettingsSelect label="Sidebar Style" options={['Expanded', 'Collapsed', 'Auto-collapse']} defaultValue="Expanded" />
                    <SaveButton />
                </div>
            );
        case 'integrations':
            return (
                <div className="space-y-3">
                    <IntegrationItem name="Google Calendar" description="Sync bookings with Google Calendar" connected={true} />
                    <IntegrationItem name="Stripe" description="Process payments and invoices" connected={true} />
                    <IntegrationItem name="Twilio" description="SMS and voice communications" connected={false} />
                    <IntegrationItem name="Mailgun" description="Transactional email delivery" connected={false} />
                    <IntegrationItem name="Zapier" description="Connect with 5000+ apps" connected={false} />
                    <IntegrationItem name="Slack" description="Team notifications and alerts" connected={false} />
                </div>
            );
        case 'billing':
            return (
                <div className="space-y-4">
                    <div className="glass rounded-xl p-4 border border-primary/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-text-primary">Pro Plan</p>
                                <p className="text-xs text-text-muted mt-0.5">$49/month · Renews Mar 12, 2026</p>
                            </div>
                            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-success/10 text-success">Active</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="glass rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-text-primary font-mono">247</p>
                            <p className="text-[10px] text-text-muted">Bookings used</p>
                        </div>
                        <div className="glass rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-text-primary font-mono">1.2K</p>
                            <p className="text-[10px] text-text-muted">Messages sent</p>
                        </div>
                        <div className="glass rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-text-primary font-mono">5</p>
                            <p className="text-[10px] text-text-muted">Team members</p>
                        </div>
                    </div>
                    <SettingsInput label="Card on file" value="•••• •••• •••• 4242" placeholder="Card number" />
                    <button className="text-xs text-primary-light hover:underline">Update payment method →</button>
                </div>
            );
        case 'team':
            return (
                <div className="space-y-3">
                    <TeamMember name="Sahil" email="sahil@orbit.app" role="Owner" />
                    <TeamMember name="Sarah Mitchell" email="sarah@orbit.app" role="Admin" />
                    <TeamMember name="James R." email="james@orbit.app" role="Staff" />
                    <div className="h-px bg-white/[0.06] my-1" />
                    <SettingsInput label="Invite by Email" value="" placeholder="colleague@company.com" type="email" />
                    <SettingsSelect label="Role" options={['Staff', 'Admin', 'Viewer']} defaultValue="Staff" />
                    <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow mt-2">
                        Send Invitation
                    </button>
                </div>
            );
    }
}

// ---- Theme Picker ----
function ThemePicker() {
    const { theme, setTheme } = useTheme();
    const themes = [
        { id: 'dark' as const, label: 'Dark', icon: Moon },
        { id: 'light' as const, label: 'Light', icon: Sun },
        { id: 'system' as const, label: 'System', icon: Monitor },
    ];
    return (
        <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">Theme</label>
            <div className="grid grid-cols-3 gap-2">
                {themes.map(t => {
                    const Icon = t.icon;
                    const active = theme === t.id;
                    return (
                        <button
                            key={t.id}
                            onClick={() => setTheme(t.id)}
                            className={cn(
                                'flex flex-col items-center gap-2 p-3.5 rounded-xl border transition-all',
                                active
                                    ? 'border-primary/40 bg-primary/10 text-primary-light'
                                    : 'border-white/[0.06] bg-white/[0.02] text-text-muted hover:bg-white/[0.04] hover:text-text-secondary'
                            )}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="text-xs font-medium">{t.label}</span>
                            {active && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// ---- Integration Item ----
function IntegrationItem({ name, description, connected }: { name: string; description: string; connected: boolean }) {
    const [isConnected, setIsConnected] = useState(connected);
    return (
        <div className="glass rounded-xl p-4 flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-text-primary">{name}</p>
                <p className="text-[11px] text-text-muted mt-0.5">{description}</p>
            </div>
            <button
                onClick={() => setIsConnected(!isConnected)}
                className={cn(
                    'px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all border',
                    isConnected
                        ? 'border-success/30 bg-success/10 text-success hover:bg-success/20'
                        : 'border-white/[0.1] text-text-muted hover:text-text-primary hover:bg-white/[0.04]'
                )}
            >
                {isConnected ? 'Connected' : 'Connect'}
            </button>
        </div>
    );
}

// ---- Team Member ----
function TeamMember({ name, email, role }: { name: string; email: string; role: string }) {
    return (
        <div className="glass rounded-xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center">
                <span className="text-xs font-semibold text-primary-light">{name.split(' ').map(n => n[0]).join('')}</span>
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary">{name}</p>
                <p className="text-[11px] text-text-muted">{email}</p>
            </div>
            <span className={cn(
                'text-[10px] font-semibold px-2 py-1 rounded-full',
                role === 'Owner' ? 'bg-primary/10 text-primary-light' :
                    role === 'Admin' ? 'bg-accent-violet/10 text-accent-violet' :
                        'bg-white/[0.06] text-text-muted'
            )}>{role}</span>
        </div>
    );
}

// ---- Main Settings Page ----
export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState<SectionId>('workspace');

    return (
        <AppShell title="Settings" subtitle="Workspace configuration">
            <div className="flex gap-6 min-h-[calc(100vh-8rem)]">
                {/* Sidebar */}
                <div className="w-[260px] flex-shrink-0 space-y-1">
                    {sections.map((section, i) => {
                        const Icon = section.icon;
                        const active = activeSection === section.id;
                        return (
                            <motion.button
                                key={section.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.03 }}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all',
                                    active
                                        ? 'bg-white/[0.06] border border-white/[0.08]'
                                        : 'hover:bg-white/[0.03]'
                                )}
                            >
                                <Icon className={cn('w-[18px] h-[18px]', active ? 'text-primary-light' : 'text-text-muted')} />
                                <div>
                                    <p className={cn('text-sm font-medium', active ? 'text-text-primary' : 'text-text-secondary')}>{section.title}</p>
                                    <p className="text-[10px] text-text-muted">{section.description}</p>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Content Panel */}
                <div className="flex-1 glass rounded-2xl p-6 border border-white/[0.06]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeSection}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <h2 className="text-lg font-semibold text-text-primary mb-1">
                                {sections.find(s => s.id === activeSection)?.title}
                            </h2>
                            <p className="text-xs text-text-muted mb-6">
                                {sections.find(s => s.id === activeSection)?.description}
                            </p>
                            <SectionContent id={activeSection} />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </AppShell>
    );
}
