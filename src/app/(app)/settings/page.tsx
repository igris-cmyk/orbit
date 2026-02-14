'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2, Mail, Bell, Shield, Palette, Globe, CreditCard, Users,
    ChevronDown, Sun, Moon, Monitor, Check, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { useTheme } from '@/components/theme-provider';
import { getWorkspaceSettings, updateWorkspaceSettings } from '@/app/actions/settings';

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
    { id: 'notifications', title: 'Notifications', description: 'Alert preferences and thresholds', icon: Bell },
    { id: 'security', title: 'Security', description: 'Authentication and access control', icon: Shield },
    { id: 'appearance', title: 'Appearance', description: 'Theme, colors, and layout preferences', icon: Palette },
    { id: 'integrations', title: 'Integrations', description: 'Connected services and APIs', icon: Globe },
    { id: 'billing', title: 'Billing', description: 'Plan, usage, and payment methods', icon: CreditCard },
];

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState<SectionId>('workspace');
    const [workspace, setWorkspace] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const data = await getWorkspaceSettings();
            setWorkspace(data);
            setIsLoading(false);
        }
        load();
    }, []);

    if (isLoading) {
        return (
            <AppShell title="Settings" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell title="Settings" subtitle="Workspace configuration">
            <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-8rem)]">
                {/* Sidebar */}
                <div className="w-full lg:w-[260px] flex-shrink-0 space-y-1 overflow-x-auto lg:overflow-visible">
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
                            <SectionContent id={activeSection} workspace={workspace} onUpdate={setWorkspace} />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </AppShell>
    );
}

// ---- Section Content Routing ----
function SectionContent({ id, workspace, onUpdate }: { id: SectionId; workspace: any; onUpdate: (data: any) => void }) {
    switch (id) {
        case 'workspace':
            return <WorkspaceSettings workspace={workspace} onUpdate={onUpdate} />;
        case 'notifications':
            return (
                <div className="space-y-4">
                    <SettingsToggle label="Critical alerts" description="Inventory depletion, system errors" defaultOn={true} />
                    <SettingsToggle label="Warning alerts" description="Low stock, overdue forms" defaultOn={true} />
                    <SettingsSelect label="Alert Digest Frequency" options={['Real-time', 'Every hour', 'Daily summary']} defaultValue="Real-time" />
                    <SaveButton />
                </div>
            );
        case 'security':
            return (
                <div className="space-y-4">
                    <SettingsInput label="Current Password" value="" placeholder="••••••••" type="password" />
                    <SettingsToggle label="Two-factor authentication" description="Require code from authenticator app" defaultOn={false} />
                    <SaveButton />
                </div>
            );
        case 'appearance':
            return (
                <div className="space-y-5">
                    <ThemePicker />
                    <SettingsToggle label="Animations" description="Enable motion and transitions throughout the app" defaultOn={true} />
                    <SaveButton />
                </div>
            );
        case 'integrations':
            return (
                <div className="space-y-3">
                    <IntegrationItem name="Google Calendar" description="Sync bookings with Google Calendar" connected={true} />
                    <IntegrationItem name="Stripe" description="Process payments and invoices" connected={true} />
                </div>
            );
        case 'billing':
            return (
                <div className="space-y-4">
                    <div className="glass rounded-xl p-4 border border-primary/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-text-primary">Pro Plan</p>
                                <p className="text-xs text-text-muted mt-0.5">$49/month · Renews next month</p>
                            </div>
                            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-success/10 text-success">Active</span>
                        </div>
                    </div>
                </div>
            );
        default:
            return <div className="text-text-muted italic text-sm">Component implementation coming soon...</div>;
    }
}

// ---- Sub-components ----
function WorkspaceSettings({ workspace, onUpdate }: { workspace: any; onUpdate: (data: any) => void }) {
    const [name, setName] = useState(workspace?.name || '');
    const [industry, setIndustry] = useState(workspace?.industry || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updated = await updateWorkspaceSettings(workspace.id, { name, industry });
            onUpdate(updated);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <SettingsInput label="Business Name" value={name} placeholder="Your business name" onChange={setName} />
            <SettingsSelect 
                label="Industry" 
                options={['Cleaning Services', 'HVAC & Plumbing', 'Wellness & Spa', 'Landscaping', 'General Services']} 
                defaultValue={industry} 
                onChange={setIndustry} 
            />
            <SaveButton onClick={handleSave} isSaving={isSaving} />
        </div>
    );
}

function SaveButton({ onClick, isSaving }: { onClick?: () => void; isSaving?: boolean }) {
    const [saved, setSaved] = useState(false);

    const handleClick = async () => {
        if (onClick) await onClick();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <button
            onClick={handleClick}
            disabled={isSaving}
            className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all mt-4',
                saved
                    ? 'bg-success/20 text-success border border-success/30'
                    : 'bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 shadow-glow'
            )}
        >
            {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : saved ? <><Check className="w-4 h-4" /> Saved</> : 'Save Changes'}
        </button>
    );
}

function SettingsInput({ label, value, placeholder, type = 'text', onChange }: { label: string; value: string; placeholder: string; type?: string; onChange?: (val: string) => void }) {
    const [val, setVal] = useState(value);
    
    // Sync with prop value
    useEffect(() => { setVal(value); }, [value]);

    return (
        <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">{label}</label>
            <input
                type={type}
                value={val}
                onChange={(e) => {
                    setVal(e.target.value);
                    onChange?.(e.target.value);
                }}
                placeholder={placeholder}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-text-primary border border-white/[0.06] bg-[#12121e] focus:border-primary/40 focus:outline-none transition-colors"
            />
        </div>
    );
}

function SettingsSelect({ label, options, defaultValue, onChange }: { label: string; options: string[]; defaultValue: string; onChange?: (val: string) => void }) {
    const [val, setVal] = useState(defaultValue);

    useEffect(() => { setVal(defaultValue); }, [defaultValue]);

    return (
        <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">{label}</label>
            <select
                value={val}
                onChange={(e) => {
                    setVal(e.target.value);
                    onChange?.(e.target.value);
                }}
                className="w-full rounded-xl px-4 py-2.5 text-sm text-text-primary bg-[#12121e] border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors"
            >
                {options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </div>
    );
}

function SettingsToggle({ label, description, defaultOn, onChange }: { label: string; description: string; defaultOn: boolean; onChange?: (val: boolean) => void }) {
    const [isOn, setIsOn] = useState(defaultOn);
    return (
        <div className="flex items-center justify-between py-3">
            <div className="flex-1 pr-4">
                <p className="text-sm font-medium text-text-primary">{label}</p>
                <p className="text-[11px] text-text-muted mt-0.5">{description}</p>
            </div>
            <button
                onClick={() => {
                    const next = !isOn;
                    setIsOn(next);
                    onChange?.(next);
                }}
                className={cn('relative inline-flex h-6 w-11 items-center rounded-full transition-colors', isOn ? 'bg-primary' : 'bg-white/[0.1]')}
            >
                <span className={cn('inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200', isOn ? 'translate-x-6' : 'translate-x-1')} />
            </button>
        </div>
    );
}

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
                                active ? 'border-primary/40 bg-primary/10 text-primary-light' : 'border-white/[0.06] bg-white/[0.02] text-text-muted hover:bg-white/[0.04]'
                            )}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="text-xs font-medium">{t.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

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
                className={cn('px-3.5 py-1.5 rounded-lg text-xs font-medium border', isConnected ? 'border-success/30 text-success' : 'border-white/[0.1] text-text-muted')}
            >
                {isConnected ? 'Connected' : 'Connect'}
            </button>
        </div>
    );
}
