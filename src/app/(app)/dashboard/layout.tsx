import { AppShell } from '@/components/layout';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <AppShell title="Command Center" subtitle="Wednesday, February 12, 2026">
            {children}
        </AppShell>
    );
}
