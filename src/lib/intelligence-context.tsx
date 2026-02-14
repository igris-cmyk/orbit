'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';

// --- Types ---
export type RiskLevel = 'high' | 'medium' | 'low';

export interface Signal {
    id: string;
    title: string;
    description: string;
    risk: RiskLevel;
    action: string;
    category: 'inventory' | 'forms' | 'communication' | 'staff';
}

export interface Insight {
    id: string;
    title: string;
    description: string;
    trend: 'up' | 'down' | 'stable';
    confidence: number;
    impact: string;
}

export interface IntelligenceState {
    isDemoMode: boolean;
    isScanning: boolean;
    healthScore: number;
    signals: Signal[];
    insights: Insight[];
    resolvedCount: number;
    toggleDemoMode: () => void;
    resolveSignal: (id: string) => void;
    resolveAll: () => Promise<void>; // Async for dramatic effect
    scanForSignals: () => void;
}

// --- Mock Data ---
const DEMO_SIGNALS: Signal[] = [
    {
        id: 's1',
        title: '3 Intake Forms Overdue',
        description: 'Client intake forms pending for >48 hours.',
        risk: 'high',
        action: 'Send Automated Reminders',
        category: 'forms'
    },
    {
        id: 's2',
        title: 'Low Stock: Nitrile Gloves',
        description: 'Inventory projected to run out in 3 days.',
        risk: 'high',
        action: 'Notify Vendor A',
        category: 'inventory'
    },
    {
        id: 's3',
        title: 'Unanswered Messages',
        description: '2 conversations waiting >12 hours.',
        risk: 'medium',
        action: 'Send Follow-up',
        category: 'communication'
    },
    {
        id: 's4',
        title: 'Unassigned Booking',
        description: 'Booking #BK-2024-001 has no staff assigned.',
        risk: 'low',
        action: 'Assign Available Staff',
        category: 'staff'
    }
];

const DEMO_INSIGHTS: Insight[] = [
    {
        id: 'i1',
        title: 'Inventory Depletion Risk',
        description: 'At current booking rate, gloves will deplete in 4 days.',
        trend: 'down',
        confidence: 92,
        impact: 'High'
    },
    {
        id: 'i2',
        title: 'Staff Capacity Alert',
        description: 'Staff capacity will be exceeded next Friday based on booking velocity.',
        trend: 'up',
        confidence: 87,
        impact: 'Medium'
    },
    {
        id: 'i3',
        title: 'No-Show Rate Increase',
        description: 'No-show rate increased 8% this week. SMS reminders recommended.',
        trend: 'up',
        confidence: 78,
        impact: 'Medium'
    }
];

// --- Context ---
const IntelligenceContext = createContext<IntelligenceState | undefined>(undefined);

export function IntelligenceProvider({ children }: { children: React.ReactNode }) {
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [healthScore, setHealthScore] = useState(78);
    const [signals, setSignals] = useState<Signal[]>([]);
    const [insights, setInsights] = useState<Insight[]>([]);
    const [resolvedCount, setResolvedCount] = useState(0);

    // Initial Load - Clear state if not in demo mode (or keep minimal "real" state)
    // For this prototype, non-demo mode is "clean slate" or "all good"
    useEffect(() => {
        if (!isDemoMode) {
            setHealthScore(98);
            setSignals([]);
            setInsights([]);
            setResolvedCount(0);
        }
    }, [isDemoMode]);

    const toggleDemoMode = useCallback(() => {
        const newMode = !isDemoMode;
        setIsDemoMode(newMode);

        if (newMode) {
            // Enter Demo Mode: Seed Data
            setHealthScore(72); // Start lower to show improvement
            setResolvedCount(0);
            scanForSignals();
        } else {
            // Exit Demo Mode: Reset to clean
            toast.info("Exiting Demo Mode");
            setHealthScore(98);
            setSignals([]);
            setInsights([]);
        }
    }, [isDemoMode]);

    const scanForSignals = useCallback(() => {
        setIsScanning(true);
        setSignals([]);

        // Simulate network/processing delay
        setTimeout(() => {
            setSignals(DEMO_SIGNALS);
            setInsights(DEMO_INSIGHTS); // Insights appear after scan? Or maybe separate. Let's do same time for simplicity.
            setIsScanning(false);
            toast.success("Orbit detected 4 operational risks");
        }, 2000);
    }, []);

    const resolveSignal = useCallback((id: string) => {
        setSignals(prev => {
            const target = prev.find(s => s.id === id);
            if (!target) return prev;
            return prev.filter(s => s.id !== id);
        });

        // Intelligent Score Update
        setHealthScore(prev => Math.min(100, prev + 5));
        setResolvedCount(prev => prev + 1);

        toast.success("Issue resolved", {
            description: "Business health score updated."
        });
    }, []);

    const resolveAll = useCallback(async () => {
        // Dramatic sequence
        const highRisk = signals.filter(s => s.risk === 'high');
        if (highRisk.length === 0) return;

        // Animate/Process
        for (const signal of highRisk) {
            // verify existence ? handled by filter
            // In a real app, we'd fire API calls here
        }

        // Batch update state after a small delay to simulate processing
        await new Promise(resolve => setTimeout(resolve, 1500));

        setSignals(prev => prev.filter(s => s.risk !== 'high'));
        setHealthScore(prev => Math.min(100, prev + (highRisk.length * 5) + 2)); // Bonus for bulk resolve
        setResolvedCount(prev => prev + highRisk.length);

        toast.success(`${highRisk.length} high-risk issues resolved`, {
            description: "Operational efficiency restored."
        });
    }, [signals]);

    return (
        <IntelligenceContext.Provider value={{
            isDemoMode,
            isScanning,
            healthScore,
            signals,
            insights,
            resolvedCount,
            toggleDemoMode,
            resolveSignal,
            resolveAll,
            scanForSignals
        }}>
            {children}
        </IntelligenceContext.Provider>
    );
}

export function useIntelligence() {
    const context = useContext(IntelligenceContext);
    if (context === undefined) {
        throw new Error('useIntelligence must be used within an IntelligenceProvider');
    }
    return context;
}
