'use client';

import { IntelligenceProvider } from '@/context/intelligence-context';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <IntelligenceProvider>
            {children}
        </IntelligenceProvider>
    );
}
