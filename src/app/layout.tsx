import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { DemoProvider } from '@/context/demo-context';

export const metadata: Metadata = {
    title: 'Orbit — Unified Operations Platform',
    description: 'Run your entire service business from one calm command center. Replace disconnected tools with a unified operations platform.',
    keywords: ['operations', 'service business', 'booking', 'inbox', 'inventory', 'automation'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            </head>
            <body className="min-h-screen bg-background text-foreground antialiased" suppressHydrationWarning>
                <ThemeProvider>
                    <DemoProvider>
                        {children}
                    </DemoProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}

