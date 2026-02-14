'use client';

import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Package, AlertTriangle, ArrowRight, RefreshCw, TrendingDown, ShoppingCart } from 'lucide-react';
import { useIntelligence } from '@/context/intelligence-context';
import { inventoryItems, type InventoryItem } from '@/lib/mock-data';

import { toast } from 'sonner';

export function InventoryForecast() {
    const { isDemoMode, addEvent } = useIntelligence();
    const [reordering, setReordering] = useState<string | null>(null);
    const [orderedItems, setOrderedItems] = useState<Set<string>>(new Set());

    // In a real app, this would come from the API/Context. 
    // For now, we use the mock data directly but filter for "critical" items.
    const criticalItems = useMemo(() => {
        return inventoryItems
            .filter(item => item.daysUntilEmpty <= 30 && !orderedItems.has(item.id)) // Show more items, hide ordered
            .sort((a, b) => a.daysUntilEmpty - b.daysUntilEmpty);
    }, [orderedItems]);

    const handleReorder = async (id: string, name: string) => {
        setReordering(id);
        await new Promise(r => setTimeout(r, 1500));
        
        addEvent({
            id: `ord-${Date.now()}`,
            eventType: 'system_report',
            description: `Reorder placed for ${name}`,
            entityType: 'inventory',
            entityId: id,
            createdAt: new Date().toISOString()
        });
        
        setOrderedItems(prev => new Set(prev).add(id));
        setReordering(null);
        toast.success(`Order placed: ${name}`, {
            description: "Vendor notified. ETA: 2 business days."
        });
    };

    return (
        <div className="glass rounded-2xl p-5 h-full flex flex-col relative overflow-hidden min-h-[250px]">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                        <Package className="w-4 h-4 text-amber-500" />
                        Inventory Forecast
                    </h3>
                    <p className="text-xs text-text-muted mt-1">
                        Predicted depletion dates
                    </p>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 space-y-3 overflow-y-auto pr-1 min-h-[200px]">
                {criticalItems.map((item, index) => (
                    <div key={item.id} className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                        
                        <div className="relative p-3 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:border-amber-500/30 transition-all flex items-center gap-3">
                            {/* Icon / Status */}
                            <div className={cn(
                                "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                                item.daysUntilEmpty <= 3 ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"
                            )}>
                                {item.daysUntilEmpty <= 3 ? (
                                    <AlertTriangle className="w-5 h-5" />
                                ) : (
                                    <TrendingDown className="w-5 h-5" />
                                )}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-0.5">
                                    <h4 className="text-sm font-medium text-text-primary truncate">{item.name}</h4>
                                    <span className={cn(
                                        "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase",
                                        item.daysUntilEmpty <= 3 ? "bg-rose-500/10 text-rose-400" : "bg-amber-500/10 text-amber-400"
                                    )}>
                                        {item.daysUntilEmpty} Days Left
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-text-muted">
                                    <span>{item.currentStock} {item.unit} remaining</span>
                                    <span>•</span>
                                    <span>Using {item.dailyUsageRate}/day</span>
                                </div>
                            </div>
                        </div>

                        {/* Hover Action */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all">
                            <button 
                                onClick={() => handleReorder(item.id, item.name)}
                                disabled={reordering === item.id}
                                className="bg-primary hover:bg-primary-dark text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1.5"
                            >
                                {reordering === item.id ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <ShoppingCart className="w-3.5 h-3.5" />
                                )}
                                {reordering === item.id ? 'Ordering...' : 'Reorder'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex justify-between items-center">
                <span className="text-[10px] text-text-muted">
                    Based on 30-day usage trends
                </span>
                <button className="text-xs text-primary hover:text-white transition-colors flex items-center gap-1">
                    View Full Inventory <ArrowRight className="w-3 h-3" />
                </button>
            </div>
        </div>
    );
}
