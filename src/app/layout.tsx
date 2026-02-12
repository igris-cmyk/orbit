import type { Metadata } from 'next';
import './globals.css';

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
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            </head>
            <body className="min-h-screen bg-[#0a0a0f] text-text-primary antialiased">
                {children}
            </body>
        </html>
    );
}
