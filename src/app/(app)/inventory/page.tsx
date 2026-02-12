'use client';

import { motion } from 'framer-motion';
import { Package, AlertTriangle, TrendingDown, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { inventoryItems } from '@/lib/mock-data';

function StockBar({ current, threshold, daysUntilEmpty }: { current: number; threshold: number; daysUntilEmpty: number }) {
    const maxDisplay = Math.max(current, threshold) * 1.5;
    const percentage = (current / maxDisplay) * 100;
    const thresholdPercentage = (threshold / maxDisplay) * 100;
    const isLow = current <= threshold;
    const isCritical = daysUntilEmpty <= 3;

    return (
        <div className="relative h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                className={cn(
                    'h-full rounded-full',
                    isCritical ? 'bg-error' : isLow ? 'bg-warning' : 'bg-success'
                )}
            />
            <div
                className="absolute top-0 bottom-0 w-px bg-white/20"
                style={{ left: `${thresholdPercentage}%` }}
            />
        </div>
    );
}

export default function InventoryPage() {
    const lowStock = inventoryItems.filter(i => i.currentStock <= i.minThreshold);
    const criticalItems = inventoryItems.filter(i => i.daysUntilEmpty <= 3);

    return (
        <AppShell title="Inventory" subtitle={`${inventoryItems.length} items tracked`}>
            <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
                        <Package className="w-5 h-5 text-text-muted mb-3" />
                        <p className="text-2xl font-bold text-text-primary font-mono">{inventoryItems.length}</p>
                        <p className="text-xs text-text-muted mt-1">Total Items</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass rounded-2xl p-5">
                        <AlertTriangle className="w-5 h-5 text-warning mb-3" />
                        <p className="text-2xl font-bold text-warning font-mono">{lowStock.length}</p>
                        <p className="text-xs text-text-muted mt-1">Below Threshold</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-5">
                        <TrendingDown className="w-5 h-5 text-error mb-3" />
                        <p className="text-2xl font-bold text-error font-mono">{criticalItems.length}</p>
                        <p className="text-xs text-text-muted mt-1">Critical (≤3 days)</p>
                    </motion.div>
                </div>

                {/* Inventory Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {inventoryItems.map((item, i) => {
                        const isLow = item.currentStock <= item.minThreshold;
                        const isCritical = item.daysUntilEmpty <= 3;
                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 + i * 0.03 }}
                                className={cn(
                                    'glass rounded-xl p-5 hover:bg-white/[0.06] transition-all cursor-pointer',
                                    isCritical && 'border-error/20',
                                    isLow && !isCritical && 'border-warning/20'
                                )}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                                        <p className="text-xs text-text-muted mt-0.5">{item.dailyUsageRate} {item.unit}/day usage rate</p>
                                    </div>
                                    {isCritical && (
                                        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error/10 text-error text-[10px] font-medium hover:bg-error/20 transition-colors">
                                            <ShoppingCart className="w-3 h-3" />
                                            Order Now
                                        </button>
                                    )}
                                    {isLow && !isCritical && (
                                        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning/10 text-warning text-[10px] font-medium hover:bg-warning/20 transition-colors">
                                            <ShoppingCart className="w-3 h-3" />
                                            Reorder
                                        </button>
                                    )}
                                </div>
                                <StockBar current={item.currentStock} threshold={item.minThreshold} daysUntilEmpty={item.daysUntilEmpty} />
                                <div className="flex items-center justify-between mt-2 text-xs">
                                    <span className="text-text-muted">{item.currentStock} {item.unit} remaining</span>
                                    <span className={cn(
                                        'font-medium',
                                        isCritical ? 'text-error' : isLow ? 'text-warning' : 'text-text-muted'
                                    )}>
                                        {item.daysUntilEmpty}d until empty
                                    </span>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </AppShell>
    );
}
