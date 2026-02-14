'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
    type DashboardStats, 
    type Suggestion, 
    type Alert, 
    type ActivityEvent,
    dashboardStats as initialStats, 
    demoStats, 
    demoSuggestions, 
    alerts as initialAlerts 
} from '@/lib/mock-data';

interface DemoContextType {
    isDemoMode: boolean;
    toggleDemoMode: () => void;
    
    // Core Data
    stats: DashboardStats;
    suggestions: Suggestion[];
    alerts: Alert[];
    events: ActivityEvent[];
    
    // Copilot State
    isCopilotOpen: boolean;
    setCopilotOpen: (open: boolean) => void;
    isScanning: boolean;
    isSimulating: boolean;
    
    // Actions
    executeAction: (suggestionId: string) => Promise<void>;
    resolveAllIssues: () => Promise<void>;
    addEvent: (event: ActivityEvent) => void;
    runSimulation: () => void;
    resetDemo: () => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: React.ReactNode }) {
    const [isDemoMode, setIsDemoMode] = useState(false);
    
    // State
    const [stats, setStats] = useState<DashboardStats>(initialStats);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
    
    // UI State
    const [isCopilotOpen, setCopilotOpen] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    // Events State
    const [events, setEvents] = useState<ActivityEvent[]>([]);

    // Initialize Demo State
    const activateDemo = useCallback(() => {
        setIsDemoMode(true);
        // Reset to initial demo state
        setStats(demoStats);
        setSuggestions([]); // Start empty, scan will populate
        setCopilotOpen(true); // Auto-open for cinematic effect
        setAlerts([
            ...initialAlerts,
            // Add specific demo alerts if needed, or rely on suggestion mapping
        ]);
        setEvents([]); // Start fresh or with some base events?
        
        // Auto-open Copilot for effect? Or wait for user. 
        // Requirement: "Global Demo Mode ... guarantees cinematic execution"
    }, []);

    const deactivateDemo = useCallback(() => {
        setIsDemoMode(false);
        setStats(initialStats);
        setSuggestions([]);
        setAlerts(initialAlerts);
        setEvents([]);
        setCopilotOpen(false);
    }, []);

    const toggleDemoMode = () => {
        if (isDemoMode) deactivateDemo();
        else activateDemo();
    };

    // Scan Effect
    useEffect(() => {
        if (isDemoMode && isCopilotOpen && suggestions.length === 0) {
            setIsScanning(true);
            // Simulate scanning delay
            const timer = setTimeout(() => {
                setIsScanning(false);
                setSuggestions(demoSuggestions);
            }, 2000); // 2s scan
            return () => clearTimeout(timer);
        }
    }, [isDemoMode, isCopilotOpen, suggestions.length]);

    // Realtime Simulation Effect
    useEffect(() => {
        if (!isDemoMode) return;

        const interval = setInterval(() => {
            // 30% chance to trigger an event every 3 seconds
            if (Math.random() > 0.7) {
                const eventTypes = ['lead_captured', 'booking_confirmed', 'payment_received', 'message_received'];
                const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
                
                let newEvent: ActivityEvent | null = null;
                const timestamp = new Date().toISOString();

                switch (type) {
                    case 'lead_captured':
                        const names = ['David Chen', 'Sarah Jones', 'Mike Ross', 'Jessica Pearson', 'Harvey Specter'];
                        const name = names[Math.floor(Math.random() * names.length)];
                        newEvent = {
                            id: `sim-${Date.now()}`,
                            eventType: 'lead_captured',
                            description: `New lead captured: ${name} via Website`,
                            entityType: 'contact',
                            entityId: `c-${Date.now()}`,
                            createdAt: timestamp
                        };
                        break;
                    case 'booking_confirmed':
                        newEvent = {
                            id: `sim-${Date.now()}`,
                            eventType: 'booking_confirmed',
                            description: 'New Booking: Commercial HVAC Maintenance',
                            entityType: 'booking',
                            entityId: `b-${Date.now()}`,
                            createdAt: timestamp
                        };
                        setStats(prev => ({
                            ...prev,
                            todayBookings: prev.todayBookings + 1,
                            revenueToday: prev.revenueToday + 350,
                            bookingsThisWeek: [...prev.bookingsThisWeek.slice(1), prev.bookingsThisWeek[6] + 1]
                        }));
                        break;
                    case 'payment_received':
                         newEvent = {
                            id: `sim-${Date.now()}`,
                             eventType: 'booking_completed', // Reusing icon
                            description: 'Payment Received: $150.00 from Invoice #4021',
                             entityType: 'invoice',
                            entityId: `i-${Date.now()}`,
                             createdAt: timestamp
                        };
                        setStats(prev => ({
                            ...prev,
                            revenueToday: prev.revenueToday + 150
                        }));
                        break;
                    case 'message_received':
                         newEvent = {
                            id: `sim-${Date.now()}`,
                            eventType: 'message_received',
                            description: 'New message from Sarah Mitchell regarding appointment',
                            entityType: 'conversation',
                            entityId: `conv-${Date.now()}`,
                            createdAt: timestamp,
                        };
                         setStats(prev => ({
                             ...prev,
                             unreadMessages: prev.unreadMessages + 1
                         }));
                        break;
                }

                if (newEvent) {
                    setEvents(prev => [newEvent!, ...prev]);
                }
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [isDemoMode]);

    // Action Execution
    const executeAction = async (id: string) => {
        const suggestion = suggestions.find(s => s.id === id);
        if (!suggestion) return;

        // Animate removal
        setSuggestions(prev => prev.filter(s => s.id !== id));
        
        // Update stats
        setStats(prev => ({
            ...prev,
            healthScore: Math.min(100, prev.healthScore + 2), // Generic boost
            pendingForms: suggestion.type === 'form' ? Math.max(0, prev.pendingForms - 1) : prev.pendingForms,
            inventoryAlerts: suggestion.type === 'inventory' ? Math.max(0, prev.inventoryAlerts - 1) : prev.inventoryAlerts,
            unreadMessages: suggestion.type === 'communication' ? Math.max(0, prev.unreadMessages - 1) : prev.unreadMessages,
        }));

        // Log Event
        const newEvent: ActivityEvent = {
            id: `demo-evt-${Date.now()}`,
            eventType: suggestion.type === 'form' ? 'reminder_sent' : 
                       suggestion.type === 'inventory' ? 'inventory_updated' :
                       suggestion.type === 'booking' ? 'staff_assigned' : 'message_sent',
            description: `Copilot Action: ${suggestion.action}`,
            entityType: 'system',
            entityId: id,
            createdAt: new Date().toISOString()
        };
        setEvents(prev => [newEvent, ...prev]);
    };

    // Bulk Resolve
    const resolveAllIssues = async () => {
        // Resolve all suggestions
        const count = suggestions.length;
        if (count === 0) return;

        // Clear suggestions
        setSuggestions([]);
        
        // Big Health Boost
        setStats(prev => ({
            ...prev,
            healthScore: 98, // Cinematic success state
            pendingForms: 0,
            unreadMessages: 0,
            inventoryAlerts: 0,
            noShowRate: 2, // Improved
        }));
        
        // Clear all critical alerts
        setAlerts(prev => prev.filter(a => a.severity === 'info'));

        // Log Event
        const newEvent: ActivityEvent = {
            id: `demo-evt-${Date.now()}`,
            eventType: 'system_report',
            description: `Operations Copilot resolved ${count} high-risk issues`,
            entityType: 'system',
            entityId: 'bulk-resolve',
            createdAt: new Date().toISOString()
        };
        setEvents(prev => [newEvent, ...prev]);
    };
    
    // Simulation State
    const [isSimulating, setIsSimulating] = useState(false);

    // Multi-step Cinematic Simulation
    const runSimulation = useCallback(() => {
        if (isSimulating) return;
        setIsSimulating(true);

        const sequence = [
            {
                delay: 500,
                action: () => {
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-1`, eventType: 'lead_captured',
                        description: 'New lead: "Tech Startup HQ" via Website',
                        entityType: 'contact', entityId: 'c-sim', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                }
            },
            {
                delay: 1500,
                action: () => {
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-2`, eventType: 'booking_confirmed',
                        description: 'Booking Confirmed: Annual Maintenance ($450)',
                        entityType: 'booking', entityId: 'b-sim', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                    setStats(prev => ({
                        ...prev,
                        todayBookings: prev.todayBookings + 1,
                        revenueToday: prev.revenueToday + 450,
                        healthScore: Math.min(100, prev.healthScore + 2)
                    }));
                }
            },
            {
                delay: 2800,
                action: () => {
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-3`, eventType: 'inventory_updated',
                        description: 'Inventory deducted: 2 Boxes Nitrile Gloves',
                        entityType: 'inventory', entityId: 'inv1', createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                }
            },
            {
                delay: 3500,
                action: () => {
                    // Trigger alert
                    const newAlert: Alert = {
                        id: `alert-${Date.now()}`, type: 'inventory', severity: 'warning',
                        title: 'Stock Alert: Nitrile Gloves',
                        description: 'Stock dropped below safe threshold after recent booking.',
                        isRead: false, createdAt: new Date().toISOString(), actionLabel: 'Reorder'
                    };
                    setAlerts(prev => [newAlert, ...prev]);
                    const newEvent: ActivityEvent = {
                        id: `sim-${Date.now()}-4`, eventType: 'inventory_alert',
                        description: 'System Alert: Glove stock below threshold',
                        entityType: 'alert', entityId: newAlert.id, createdAt: new Date().toISOString()
                    };
                    setEvents(prev => [newEvent, ...prev]);
                    setStats(prev => ({ ...prev, healthScore: prev.healthScore - 1 })); 
                }
            }
        ];

        sequence.forEach(({ delay, action }) => {
            setTimeout(action, delay);
        });

        setTimeout(() => setIsSimulating(false), 4500);
    }, [isSimulating]);
    
    // Allow external event addition (for simulation)
    const addEvent = (event: ActivityEvent) => {
        setEvents(prev => [event, ...prev]);
    };
    
    const resetDemo = () => {
        setIsSimulating(false);
        activateDemo();
    };

    return (
        <DemoContext.Provider value={{
            isDemoMode,
            toggleDemoMode,
            stats,
            suggestions,
            alerts,
            events,
            isCopilotOpen,
            setCopilotOpen,
            isScanning,
            isSimulating,
            executeAction,
            resolveAllIssues,
            addEvent,
            runSimulation,
            resetDemo
        }}>
            {children}
        </DemoContext.Provider>
    );
}

export function useDemo() {
    const context = useContext(DemoContext);
    if (context === undefined) {
        throw new Error('useDemo must be used within a DemoProvider');
    }
    return context;
}
