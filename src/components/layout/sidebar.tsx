'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { navItems, bottomNavItems, getNavItemsForRole, ChevronLeft, ChevronRight, LogOut } from '@/lib/navigation';
import type { NavItem } from '@/lib/navigation';

interface SidebarProps {
    className?: string;
    onClose?: () => void;
}

export function Sidebar({ className, onClose }: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [userRole, setUserRole] = useState<'owner' | 'staff'>('owner');
    const pathname = usePathname();

    useEffect(() => {
        let mounted = true;

        async function loadRole() {
            try {
                const { getSession } = await import('@/app/actions/auth');
                const session = await getSession();
                
                if (mounted) {
                    if (session) {
                        setUserRole(session.role);
                    } else {
                        // Fallback for demo mode if session is missing/DB down
                        console.log("No session found, defaulting to owner for demo");
                        setUserRole('owner'); 
                    }
                }
            } catch (err) {
                console.error("Failed to load session role:", err);
                // Fallback for demo mode 
                if (mounted) setUserRole('owner');
            }
        }
        
        loadRole();
        
        return () => { mounted = false; };
    }, []);

    const filteredNav = getNavItemsForRole(userRole);

    return (
        <motion.aside
            animate={{ width: collapsed ? 72 : 260 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className={cn(
                "fixed left-0 top-0 bottom-0 z-40 flex flex-col glass border-r border-white/[0.06] transition-transform duration-300 md:translate-x-0",
                className
            )}
        >
            {/* Logo */}
            <div className="flex items-center h-16 px-5 border-b border-white/[0.06]">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-sm">O</span>
                    </div>
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                                className="text-lg font-semibold text-text-primary tracking-tight"
                            >
                                Orbit
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Link>
            </div>

            {/* Nav items */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                {filteredNav.main.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                                isActive
                                    ? 'text-text-primary bg-white/[0.08]'
                                    : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.04]'
                            )}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeNav"
                                    className="absolute inset-0 rounded-xl bg-white/[0.08] border border-white/[0.06]"
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                />
                            )}
                            <Icon className={cn('w-[18px] h-[18px] flex-shrink-0 relative z-10', isActive && 'text-primary-light')} />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="relative z-10 whitespace-nowrap"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom section */}
            <div className="py-4 px-3 border-t border-white/[0.06] space-y-1">
                {filteredNav.bottom.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-white/[0.04] transition-all duration-200"
                        >
                            <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="whitespace-nowrap"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Link>
                    );
                })}

                {/* Collapse toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:text-text-secondary hover:bg-white/[0.04] transition-all duration-200 w-full"
                >
                    {collapsed ? (
                        <ChevronRight className="w-[18px] h-[18px] flex-shrink-0" />
                    ) : (
                        <ChevronLeft className="w-[18px] h-[18px] flex-shrink-0" />
                    )}
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="whitespace-nowrap"
                            >
                                Collapse
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>
        </motion.aside>
    );
}
