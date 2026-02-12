'use client';

import { Search, Bell, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { alerts } from '@/lib/mock-data';

interface TopbarProps {
    title?: string;
    subtitle?: string;
}

export function Topbar({ title, subtitle }: TopbarProps) {
    const unreadAlerts = alerts.filter(a => !a.isRead).length;

    return (
        <header className="h-16 border-b border-white/[0.06] flex items-center justify-between px-6 glass">
            {/* Left - Page title */}
            <div>
                {title && (
                    <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
                )}
                {subtitle && (
                    <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
                )}
            </div>

            {/* Right - Actions */}
            <div className="flex items-center gap-3">
                {/* Search */}
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-text-muted hover:text-text-secondary hover:bg-white/[0.04] transition-all border border-white/[0.06] min-w-[200px]">
                    <Search className="w-4 h-4" />
                    <span>Search...</span>
                    <kbd className="ml-auto text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
                </button>

                {/* Alerts */}
                <button className="relative p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-all">
                    <Bell className="w-[18px] h-[18px]" />
                    {unreadAlerts > 0 && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-error rounded-full flex items-center justify-center">
                            <span className="text-[9px] font-bold text-white">{unreadAlerts}</span>
                        </div>
                    )}
                </button>

                {/* Quick action */}
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow">
                    <Plus className="w-4 h-4" />
                    <span>New</span>
                </button>

                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-accent-violet/30 border border-white/[0.1] flex items-center justify-center">
                    <span className="text-xs font-semibold text-text-primary">S</span>
                </div>
            </div>
        </header>
    );
}
