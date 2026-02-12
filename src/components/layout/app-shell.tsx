'use client';

import { Sidebar } from './sidebar';
import { Topbar } from './topbar';

interface AppShellProps {
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
}

export function AppShell({ children, title, subtitle }: AppShellProps) {
    return (
        <div className="min-h-screen bg-[#0a0a0f]">
            <Sidebar />
            <div className="ml-[260px] transition-all duration-300">
                <Topbar title={title} subtitle={subtitle} />
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
