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
        <div className="h-screen overflow-hidden bg-[#0a0a0f]">
            <Sidebar />
            <div className="ml-[260px] flex flex-col h-full transition-all duration-300">
                <Topbar title={title} subtitle={subtitle} />
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
