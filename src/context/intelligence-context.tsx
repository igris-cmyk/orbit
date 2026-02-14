'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { 
    type ActivityEvent,
    type Alert,
    type InventoryItem,
    inventoryItems
} from '@/lib/mock-data';

// --- Types (Matched to Reference) ---
export type RiskLevel = 'high' | 'medium' | 'low';

export interface Signal {
    id: string;
    title: string;
    description: string;
    risk: RiskLevel;
    action: string;
    category: 'inventory' | 'forms' | 'communication' | 'staff' | 'booking';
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
    isSimulating: boolean;
    
    // Core Data
    healthScore: number;
    signals: Signal[];
    insights: Insight[];
    events: ActivityEvent[];
    alerts: Alert[]; // Keep alerts for backward compatibility or direct system alerts
    resolvedCount: number;
    inventory: InventoryItem[];
    
    // Actions
    toggleDemoMode: () => void;
    resolveSignal: (id: string) => void;
    resolveAll: () => Promise<void>;
    scanForSignals: () => void;
    runSimulation: () => void;
    addEvent: (event: ActivityEvent) => void;
    consumeInventory: (id: string, amount?: number) => void;
    restockInventory: (id: string, amount: number) => void;
    addItem: (item: Omit<InventoryItem, 'id' | 'daysUntilEmpty'>) => void;
}

// --- Mock Data (Merged) ---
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
    }
];

// --- Context ---
const IntelligenceContext = createContext<IntelligenceState | undefined>(undefined);

export function IntelligenceProvider({ children }: { children: React.ReactNode }) {
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);
    
    // Data States
    const [healthScore, setHealthScore] = useState(98);
    const [signals, setSignals] = useState<Signal[]>([]);
    const [insights, setInsights] = useState<Insight[]>([]);
    const [events, setEvents] = useState<ActivityEvent[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [resolvedCount, setResolvedCount] = useState(0);
    
    // Inventory State (New)
    const [inventory, setInventory] = useState<InventoryItem[]>([]);

    // Initial Load / Reset
    useEffect(() => {
        if (!isDemoMode) {
            setHealthScore(98);
            setSignals([]);
            setInsights([]);
            setResolvedCount(0);
            setInventory(inventoryItems); // Reset to default
        } else {
             setInventory(inventoryItems); // Ensure inventory is loaded in demo too
        }
    }, [isDemoMode]);

    const toggleDemoMode = useCallback(() => {
        const newMode = !isDemoMode;
        setIsDemoMode(newMode);

        if (newMode) {
            // Enter Demo Mode
            setHealthScore(72);
            setResolvedCount(0);
            scanForSignals();
            toast.success("Global Demo Mode Active");
        } else {
            // Exit
            toast.info("Exiting Demo Mode");
        }
    }, [isDemoMode]);

    const scanForSignals = useCallback(() => {
        setIsScanning(true);
        setSignals([]);

        setTimeout(() => {
            setSignals(DEMO_SIGNALS);
            setInsights(DEMO_INSIGHTS);
            setIsScanning(false);
            toast.success(`Orbit detected ${DEMO_SIGNALS.length} operational risks`);
        }, 2000);
    }, []);

    const resolveSignal = useCallback((id: string) => {
        setSignals(prev => {
            const target = prev.find(s => s.id === id);
            if (!target) return prev;
            
            // Log Event
            const newEvent: ActivityEvent = {
                id: `evt-${Date.now()}`,
                eventType: 'system_report',
                description: `Resolved: ${target.title}`,
                entityType: 'system',
                entityId: id,
                createdAt: new Date().toISOString()
            };
            setEvents(prevEvt => [newEvent, ...prevEvt]);
            
            return prev.filter(s => s.id !== id);
        });

        setHealthScore(prev => Math.min(100, prev + 5));
        setResolvedCount(prev => prev + 1);
        toast.success("Issue resolved");
    }, []);

    const resolveAll = useCallback(async () => {
        const highRisk = signals.filter(s => s.risk === 'high');
        if (highRisk.length === 0) return;

        // Cinematic Delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        setSignals(prev => prev.filter(s => s.risk !== 'high'));
        setHealthScore(prev => Math.min(100, prev + (highRisk.length * 5) + 2));
        setResolvedCount(prev => prev + highRisk.length);

        // Log Bulk Event
        const newEvent: ActivityEvent = {
            id: `evt-${Date.now()}`,
            eventType: 'system_report',
            description: `Auto-resolved ${highRisk.length} high-risk issues`,
            entityType: 'system',
            entityId: 'bulk-resolve',
            createdAt: new Date().toISOString()
        };
        setEvents(prev => [newEvent, ...prev]);

        toast.success(`${highRisk.length} high-risk issues resolved`);
    }, [signals]);

    const consumeInventory = useCallback((id: string, amount: number = 1) => {
        setInventory(prev => prev.map(item => {
            if (item.id === id) {
                const newStock = Math.max(0, item.currentStock - amount);
                const newDays = Math.floor(newStock / (item.dailyUsageRate || 1));
                
                // Trigger alert if crosses threshold
                if (newStock <= item.minThreshold && item.currentStock > item.minThreshold) {
                    toast.warning(`Low stock alert: ${item.name}`);
                    addEvent({
                        id: `alert-${Date.now()}`,
                        eventType: 'inventory_alert',
                        description: `Low stock: ${item.name} (${newStock} remaining)`,
                        entityType: 'inventory',
                        entityId: item.id,
                        createdAt: new Date().toISOString()
                    });
                }
                return { ...item, currentStock: newStock, daysUntilEmpty: newDays };
            }
            return item;
        }));
    }, []);

    const restockInventory = useCallback((id: string, amount: number) => {
        setInventory(prev => prev.map(item => {
            if (item.id === id) {
                const newStock = item.currentStock + amount;
                const newDays = Math.floor(newStock / (item.dailyUsageRate || 1));
                return { ...item, currentStock: newStock, daysUntilEmpty: newDays };
            }
            return item;
        }));
        
        // Find item name for toast
        const item = inventory.find(i => i.id === id);
        if (item) {
             addEvent({
                id: `restock-${Date.now()}`,
                eventType: 'inventory_updated',
                description: `Restocked ${amount} units of ${item.name}`,
                entityType: 'inventory',
                entityId: id,
                createdAt: new Date().toISOString()
            });
        }
    }, [inventory]);

    const addItem = useCallback((item: Omit<InventoryItem, 'id' | 'daysUntilEmpty'>) => {
        const newItem: InventoryItem = {
            ...item,
            id: `inv-${Date.now()}`,
            daysUntilEmpty: Math.floor(item.currentStock / (item.dailyUsageRate || 1))
        };
        
        setInventory(prev => [newItem, ...prev]);
        toast.success(`Added ${item.name} to inventory`);
        
        addEvent({
            id: `add-${Date.now()}`,
            eventType: 'inventory_updated',
            description: `New item added: ${item.name}`,
            entityType: 'inventory',
            entityId: newItem.id,
            createdAt: new Date().toISOString()
        });
    }, []);

    // --- Realtime Engine (Ported from DemoContext) ---
    useEffect(() => {
        if (!isDemoMode) return;

        const interval = setInterval(() => {
            if (Math.random() > 0.7) {
                const eventTypes = ['lead_captured', 'booking_confirmed', 'payment_received'];
                const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
                
                let newEvent: ActivityEvent | null = null;
                const timestamp = new Date().toISOString();

                if (type === 'lead_captured') {
                    newEvent = {
                        id: `sim-${Date.now()}`,
                        eventType: 'lead_captured',
                        description: 'New lead captured via Website',
                        entityType: 'contact',
                        entityId: `c-${Date.now()}`,
                        createdAt: timestamp
                    };
                } else if (type === 'booking_confirmed') {
                    newEvent = {
                        id: `sim-${Date.now()}`,
                        eventType: 'booking_confirmed',
                        description: 'New Booking Confirmed',
                        entityType: 'booking',
                        entityId: `b-${Date.now()}`,
                        createdAt: timestamp
                    };
                    // Dynamic Stats Update would happen here if we kept stats state fully local or exposed setters
                    // For now, we update Health Score slightly
                    setHealthScore(prev => Math.min(100, prev + 1)); 
                }

                if (newEvent) {
                    setEvents(prev => [newEvent!, ...prev]);
                }
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [isDemoMode]);

    const runSimulation = useCallback(() => {
        if (isSimulating) return;
        setIsSimulating(true);

        const sequence = [
            {
                delay: 500,
                action: () => {
                    setEvents(prev => [{
                        id: `sim-run-${Date.now()}-1`, eventType: 'lead_captured',
                        description: 'New lead: "Tech Startup HQ"',
                        entityType: 'contact', entityId: 'c-sim', createdAt: new Date().toISOString()
                    }, ...prev]);
                }
            },
            {
                delay: 1500,
                action: () => {
                    setEvents(prev => [{
                        id: `sim-run-${Date.now()}-2`, eventType: 'booking_confirmed',
                        description: 'Booking Confirmed: Annual Maintenance',
                        entityType: 'booking', entityId: 'b-sim', createdAt: new Date().toISOString()
                    }, ...prev]);
                    setHealthScore(prev => Math.min(100, prev + 2));
                }
            },
            {
                delay: 2800,
                action: () => {
                    setSignals(prev => [{
                        id: `sim-sig-${Date.now()}`,
                        title: 'Stock Alert: Nitrile Gloves',
                        description: 'Stock dropped below safe threshold.',
                        risk: 'high',
                        action: 'Reorder',
                        category: 'inventory'
                    }, ...prev]);
                    setHealthScore(prev => Math.max(0, prev - 5));
                    
                    setEvents(prev => [{
                        id: `sim-run-${Date.now()}-3`, eventType: 'inventory_alert',
                        description: 'System Alert: Glove stock below threshold',
                        entityType: 'alert', entityId: 'alert-sim', createdAt: new Date().toISOString()
                    }, ...prev]);
                }
            }
        ];

        sequence.forEach(({ delay, action }) => {
            setTimeout(action, delay);
        });

        setTimeout(() => setIsSimulating(false), 4000);
    }, [isSimulating]);
    
    const addEvent = (event: ActivityEvent) => {
        setEvents(prev => [event, ...prev]);
    };

    return (
        <IntelligenceContext.Provider value={{
            isDemoMode,
            isScanning,
            isSimulating,
            healthScore,
            signals,
            insights,
            events,
            alerts,
            resolvedCount,
            toggleDemoMode,
            resolveSignal,
            resolveAll,
            scanForSignals,
            runSimulation,
            addEvent,
            inventory,
            consumeInventory,
            restockInventory,
            addItem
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
