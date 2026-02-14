'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Bell, Plus, Calendar, Users, FileText, Settings, LogOut, XCircle, AlertTriangle, Activity, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { alerts } from '@/lib/mock-data';
import Link from 'next/link';

interface TopbarProps {
    title?: string;
    subtitle?: string;
    onMenuClick?: () => void;
}

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
    useEffect(() => {
        const listener = (e: MouseEvent) => {
            if (!ref.current || ref.current.contains(e.target as Node)) return;
            handler();
        };
        document.addEventListener('mousedown', listener);
        return () => document.removeEventListener('mousedown', listener);
    }, [ref, handler]);
}

export function Topbar({ title, subtitle, onMenuClick }: TopbarProps) {
    const [showAlerts, setShowAlerts] = useState(false);
    const [showNewMenu, setShowNewMenu] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [session, setSession] = useState<any>(null);
    const [dbAlerts, setDbAlerts] = useState<any[]>([]);

    useEffect(() => {
        async function loadData() {
            const { getSession } = await import('@/app/actions/auth');
            const { getAlerts } = await import('@/app/actions/alerts');
            
            const [sessionData, alertsData] = await Promise.all([
                getSession(),
                getAlerts()
            ]);
            
            setSession(sessionData);
            setDbAlerts(alertsData);
        }
        loadData();
    }, []);

    const unreadAlerts = dbAlerts.filter(a => !a.isRead);

    const alertsRef = useRef<HTMLDivElement>(null);
    const newRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    useClickOutside(alertsRef, () => setShowAlerts(false));
    useClickOutside(newRef, () => setShowNewMenu(false));
    useClickOutside(profileRef, () => setShowProfile(false));

    const severityConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
        critical: { icon: XCircle, color: 'text-error', bg: 'bg-error/10' },
        warning: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
        info: { icon: Activity, color: 'text-primary-light', bg: 'bg-primary/10' },
    };
    return (
        <header className="h-16 border-b border-white/[0.06] flex items-center justify-between px-6 glass relative z-50">
            {/* Left - Page title */}
            <div className="flex items-center gap-4">
                <button 
                    className="md:hidden p-2 -ml-2 text-text-secondary hover:text-text-primary hover:bg-white/[0.04] rounded-lg transition-colors"
                    onClick={onMenuClick}
                >
                    <Menu className="w-5 h-5" />
                </button>
                <div>
                    {title && (
                    <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
                )}
                {subtitle && (
                    <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
                )}
                </div>
            </div>

            {/* Right - Actions */}
            <div className="flex items-center gap-3">
                {/* Search */}
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-text-muted hover:text-text-secondary hover:bg-white/[0.04] transition-all border border-white/[0.06] min-w-[200px]">
                    <Search className="w-4 h-4" />
                    <span>Search...</span>
                    <kbd className="ml-auto text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
                </button>

                {/* Alerts Dropdown */}
                <div className="relative" ref={alertsRef}>
                    <button
                        onClick={() => { setShowAlerts(!showAlerts); setShowNewMenu(false); setShowProfile(false); }}
                        className="relative p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-all"
                    >
                        <Bell className="w-[18px] h-[18px]" />
                        {unreadAlerts.length > 0 && (
                            <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-error rounded-full flex items-center justify-center">
                                <span className="text-[9px] font-bold text-white">{unreadAlerts.length}</span>
                            </div>
                        )}
                    </button>
                    {showAlerts && (
                        <div className="absolute right-0 top-full mt-2 dropdown-menu" style={{ minWidth: '340px' }}>
                            <div className="dropdown-label">Alerts</div>
                            {unreadAlerts.length === 0 ? (
                                <div className="dropdown-item text-text-muted">No unread alerts</div>
                            ) : (
                                unreadAlerts.slice(0, 5).map((alert) => {
                                    const config = severityConfig[alert.severity];
                                    const Icon = config.icon;
                                    return (
                                        <Link
                                            key={alert.id}
                                            href="/alerts"
                                            className="dropdown-item"
                                            onClick={() => setShowAlerts(false)}
                                        >
                                            <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', config.bg)}>
                                                <Icon className={cn('w-3.5 h-3.5', config.color)} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[13px] text-text-primary truncate">{alert.title}</p>
                                                <p className="text-[11px] text-text-muted truncate mt-0.5">{alert.description}</p>
                                            </div>
                                        </Link>
                                    );
                                })
                            )}
                            <div className="dropdown-separator" />
                            <Link
                                href="/alerts"
                                className="dropdown-item justify-center text-primary-light"
                                onClick={() => setShowAlerts(false)}
                            >
                                View all alerts →
                            </Link>
                        </div>
                    )}
                </div>

                {/* + New Dropdown */}
                <div className="relative" ref={newRef}>
                    <button
                        onClick={() => { setShowNewMenu(!showNewMenu); setShowAlerts(false); setShowProfile(false); }}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow"
                    >
                        <Plus className="w-4 h-4" />
                        <span>New</span>
                    </button>
                    {showNewMenu && (
                        <div className="absolute right-0 top-full mt-2 dropdown-menu">
                            <div className="dropdown-label">Quick Actions</div>
                            <Link href="/bookings?new=booking" className="dropdown-item" onClick={() => setShowNewMenu(false)}>
                                <Calendar className="w-4 h-4 text-primary-light" />
                                New Booking
                            </Link>
                            <Link href="/settings/staff?new=staff" className="dropdown-item" onClick={() => setShowNewMenu(false)}>
                                <Users className="w-4 h-4 text-primary-light" />
                                Invite Staff
                            </Link>
                            <Link href="/inbox" className="dropdown-item" onClick={() => setShowNewMenu(false)}>
                                <Users className="w-4 h-4 text-primary-light" />
                                New Contact
                            </Link>
                            <Link href="/forms" className="dropdown-item" onClick={() => setShowNewMenu(false)}>
                                <FileText className="w-4 h-4 text-primary-light" />
                                New Form
                            </Link>
                        </div>
                    )}
                </div>

                {/* Avatar / Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                    <button
                        onClick={() => { setShowProfile(!showProfile); setShowAlerts(false); setShowNewMenu(false); }}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-accent-violet/30 border border-white/[0.1] flex items-center justify-center hover:border-primary/30 transition-all font-bold text-text-primary"
                    >
                        {session?.name ? session.name[0].toUpperCase() : 'S'}
                    </button>
                    {showProfile && (
                        <div className="absolute right-0 top-full mt-2 dropdown-menu">
                            <div className="px-3 py-2.5">
                                <p className="text-sm font-semibold text-text-primary">{session?.name || 'Loading...'}</p>
                                <p className="text-[11px] text-text-muted">{session?.email || '...'}</p>
                            </div>
                            <div className="dropdown-separator" />
                            <Link href="/settings" className="dropdown-item" onClick={() => setShowProfile(false)}>
                                <Settings className="w-4 h-4 text-text-muted" />
                                Settings
                            </Link>
                            <button 
                                onClick={async () => {
                                    const { logout } = await import('@/app/actions/auth');
                                    await logout();
                                }}
                                className="dropdown-item dropdown-item-danger w-full"
                            >
                                <LogOut className="w-4 h-4" />
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
