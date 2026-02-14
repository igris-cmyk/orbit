'use client';


import { useState } from 'react';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { AnimatePresence, motion } from 'framer-motion';

interface AppShellProps {
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
}

export function AppShell({ children, title, subtitle }: AppShellProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="h-screen overflow-hidden bg-[#0a0a0f]">
            {/* Desktop Sidebar: always visible on md+, hidden on mobile */}
            <Sidebar className="hidden md:flex" />

            {/* Mobile Sidebar & Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
                        />
                        {/* Mobile Sidebar */}
                        <Sidebar 
                            className="flex md:hidden w-[260px] translate-x-0" 
                            onClose={() => setMobileMenuOpen(false)}
                        />
                    </>
                )}
            </AnimatePresence>

            <div className="flex flex-col h-full transition-all duration-300 md:ml-[260px] ml-0">
                <Topbar 
                    title={title} 
                    subtitle={subtitle} 
                    onMenuClick={() => setMobileMenuOpen(true)}
                />
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
