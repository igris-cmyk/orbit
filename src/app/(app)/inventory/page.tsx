'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, AlertTriangle, TrendingDown, ShoppingCart, Activity, RefreshCw, Plus, Minus, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { useIntelligence } from '@/context/intelligence-context';
import { toast } from 'sonner';

function StockBar({ current, threshold, daysUntilEmpty }: { current: number; threshold: number; daysUntilEmpty: number }) {
    // Calculate display range (max is either current stock or threshold * 2 for context)
    const maxDisplay = Math.max(current, threshold * 2) || 100;
    const percentage = Math.min(100, (current / maxDisplay) * 100);
    const thresholdPercentage = Math.min(100, (threshold / maxDisplay) * 100);
    
    // Status Logic
    const isCritical = current <= 0 || daysUntilEmpty <= 2;
    const isLow = current <= threshold;

    return (
        <div className="relative h-2.5 bg-white/[0.06] rounded-full overflow-hidden mt-3">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.1) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.1) 50%,rgba(255,255,255,.1) 75%,transparent 75%,transparent)', backgroundSize: '8px 8px' }} />
            
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={cn(
                    'h-full rounded-full transition-colors duration-500 relative z-10',
                    isCritical ? 'bg-gradient-to-r from-rose-600 to-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 
                    isLow ? 'bg-gradient-to-r from-amber-600 to-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 
                    'bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                )}
            />
            
            {/* Threshold Line */}
            <div
                className="absolute top-0 bottom-0 w-0.5 bg-white/50 z-20"
                style={{ left: `${thresholdPercentage}%` }}
            >
                <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-white rounded-full text-[6px] flex items-center justify-center text-black font-bold">
                   ! 
                </div>
            </div>
        </div>
    );
}

export default function InventoryPage() {
    const { inventory, consumeInventory, restockInventory, addItem } = useIntelligence();
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<'all' | 'low' | 'critical'>('all');
    const [isAdding, setIsAdding] = useState(false);
    const [newItem, setNewItem] = useState({
        name: '',
        currentStock: 0,
        minThreshold: 0,
        unit: 'units',
        dailyUsageRate: 0
    });

    const handleAddItem = (e: React.FormEvent) => {
        e.preventDefault();
        addItem(newItem);
        setIsAdding(false);
        setNewItem({ name: '', currentStock: 0, minThreshold: 0, unit: 'units', dailyUsageRate: 0 });
    };

    // Filter Items
    const filteredItems = inventory.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const isCritical = item.currentStock <= 0 || item.daysUntilEmpty <= 2;
        const isLow = !isCritical && item.currentStock <= item.minThreshold;

        if (filter === 'low') return matchesSearch && isLow;
        if (filter === 'critical') return matchesSearch && isCritical;
        return matchesSearch;
    });

    const lowStockCount = inventory.filter(i => i.currentStock > 0 && i.currentStock <= i.minThreshold && i.daysUntilEmpty > 2).length;
    const criticalCount = inventory.filter(i => i.currentStock <= 0 || i.daysUntilEmpty <= 2).length;

    const handleConsume = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        consumeInventory(id, 1);
        toast.info("Used 1 unit");
    };

    const handleRestock = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        restockInventory(id, 10);
        toast.success("Restocked 10 units");
    };

    return (
        <AppShell title="Inventory Management" subtitle="Real-time stock tracking">
            <div className="space-y-6 pb-20 relative">
                {/* Add Item Modal Overlay */}
                <AnimatePresence>
                    {isAdding && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-[#0f111a] border border-white/[0.1] rounded-2xl p-6 w-full max-w-md shadow-2xl relative"
                            >
                                <h2 className="text-lg font-bold text-white mb-4">Add New Inventory Item</h2>
                                <form onSubmit={handleAddItem} className="space-y-4">
                                    <div>
                                        <label className="text-xs text-text-muted uppercase font-bold block mb-1.5">Item Name</label>
                                        <input
                                            required
                                            type="text"
                                            value={newItem.name}
                                            onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                                            className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary/50 outline-none"
                                            placeholder="e.g., Heavy Duty Bolts"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-text-muted uppercase font-bold block mb-1.5">Initial Stock</label>
                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                value={newItem.currentStock}
                                                onChange={e => setNewItem({ ...newItem, currentStock: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary/50 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-text-muted uppercase font-bold block mb-1.5">Min Threshold</label>
                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                value={newItem.minThreshold}
                                                onChange={e => setNewItem({ ...newItem, minThreshold: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary/50 outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-text-muted uppercase font-bold block mb-1.5">Unit Type</label>
                                            <input
                                                required
                                                type="text"
                                                value={newItem.unit}
                                                onChange={e => setNewItem({ ...newItem, unit: e.target.value })}
                                                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary/50 outline-none"
                                                placeholder="e.g., box, kg, unit"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-text-muted uppercase font-bold block mb-1.5">Daily Usage</label>
                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                value={newItem.dailyUsageRate}
                                                onChange={e => setNewItem({ ...newItem, dailyUsageRate: parseInt(e.target.value) || 0 })}
                                                className="w-full bg-white/[0.03] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-text-primary focus:border-primary/50 outline-none"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsAdding(false)}
                                            className="flex-1 px-4 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-text-muted hover:text-text-primary text-sm font-medium transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors"
                                        >
                                            Add Item
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        className="glass rounded-2xl p-5 relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10">
                            <Package className="w-5 h-5 text-primary-light mb-3" />
                            <p className="text-3xl font-bold text-text-primary font-mono">{inventory.length}</p>
                            <p className="text-xs text-text-muted mt-1 uppercase tracking-wider">Total Items</p>
                        </div>
                    </motion.div>
                    
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        transition={{ delay: 0.05 }} 
                        className="glass rounded-2xl p-5 relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10">
                            <AlertTriangle className="w-5 h-5 text-amber-500 mb-3" />
                            <p className="text-3xl font-bold text-amber-500 font-mono">{lowStockCount}</p>
                            <p className="text-xs text-text-muted mt-1 uppercase tracking-wider">Low Stock Alerts</p>
                        </div>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        transition={{ delay: 0.1 }} 
                        className="glass rounded-2xl p-5 relative overflow-hidden group"
                    >
                         <div className="absolute inset-0 bg-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10">
                            <TrendingDown className="w-5 h-5 text-rose-500 mb-3" />
                            <p className="text-3xl font-bold text-rose-500 font-mono">{criticalCount}</p>
                            <p className="text-xs text-text-muted mt-1 uppercase tracking-wider">Critical Bottlenecks</p>
                        </div>
                    </motion.div>
                </div>

                {/* Controls */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full sm:w-auto">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                        <input 
                            type="text" 
                            placeholder="Search inventory..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white/[0.03] border border-white/[0.06] rounded-xl text-sm text-text-primary focus:outline-none focus:border-primary/50 transition-colors"
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                        <button 
                            onClick={() => setFilter('all')}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                                filter === 'all' ? "bg-primary/20 text-primary-light border border-primary/20" : "text-text-muted hover:bg-white/[0.04]"
                            )}
                        >
                            All Items
                        </button>
                        <button 
                            onClick={() => setFilter('low')}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                                filter === 'low' ? "bg-amber-500/20 text-amber-500 border border-amber-500/20" : "text-text-muted hover:bg-white/[0.04]"
                            )}
                        >
                            Low Stock
                        </button>
                        <button 
                            onClick={() => setFilter('critical')}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                                filter === 'critical' ? "bg-rose-500/20 text-rose-500 border border-rose-500/20" : "text-text-muted hover:bg-white/[0.04]"
                            )}
                        >
                            Critical
                        </button>
                        <div className="w-px h-4 bg-white/10 mx-1" />
                        <button 
                            onClick={() => setIsAdding(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-text-secondary hover:text-text-primary hover:bg-white/[0.06] transition-colors text-xs font-medium"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add Item
                        </button>
                    </div>
                </div>

                {/* Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                        {filteredItems.map((item) => {
                             const isCritical = item.currentStock <= 0 || item.daysUntilEmpty <= 2;
                             const isLow = !isCritical && item.currentStock <= item.minThreshold;
                            
                             return (
                                <motion.div
                                    layout
                                    key={item.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={cn(
                                        "glass p-4 rounded-xl border transition-all duration-300 group",
                                        isCritical ? "border-rose-500/30 bg-rose-500/[0.02]" :
                                        isLow ? "border-amber-500/30 bg-amber-500/[0.02]" :
                                        "border-white/[0.06] hover:border-white/[0.1]"
                                    )}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-sm font-semibold text-text-primary">{item.name}</h3>
                                            <p className="text-[10px] text-text-muted mt-0.5">{item.id}</p>
                                        </div>
                                        <div className={cn(
                                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                                            isCritical ? "bg-rose-500/20 text-rose-500" : 
                                            isLow ? "bg-amber-500/20 text-amber-500" : 
                                            "bg-emerald-500/20 text-emerald-400"
                                        )}>
                                            {isCritical ? 'Critical' : isLow ? 'Low Stock' : 'Healthy'}
                                        </div>
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-2 mb-4">
                                        <div className="bg-black/20 rounded-lg p-2">
                                            <p className="text-[10px] text-text-muted mb-0.5">In Stock</p>
                                            <div className="flex items-baseline gap-1">
                                                <span className={cn(
                                                    "text-lg font-mono font-bold",
                                                    isCritical ? "text-rose-500" :
                                                    isLow ? "text-amber-500" : "text-text-primary"
                                                )}>
                                                    {item.currentStock}
                                                </span>
                                                <span className="text-[10px] text-text-muted">{item.unit}</span>
                                            </div>
                                        </div>
                                        <div className="bg-black/20 rounded-lg p-2">
                                            <p className="text-[10px] text-text-muted mb-0.5">Usage / Day</p>
                                            <p className="text-lg font-mono font-bold text-text-primary">{item.dailyUsageRate}</p>
                                        </div>
                                    </div>

                                    <StockBar current={item.currentStock} threshold={item.minThreshold} daysUntilEmpty={item.daysUntilEmpty} />
                                    
                                    <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={(e) => handleConsume(item.id, e)}
                                            className="p-1.5 rounded-lg hover:bg-white/[0.06] text-text-muted hover:text-text-primary transition-colors flex items-center gap-1.5 text-[10px]"
                                            title="Simulate Usage"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                            Use
                                        </button>
                                        
                                        <button 
                                            onClick={(e) => handleRestock(item.id, e)}
                                            className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary-light text-[10px] font-medium transition-colors flex items-center gap-1.5"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            Restock
                                        </button>
                                    </div>
                                </motion.div>
                             );
                        })}
                    </AnimatePresence>
                 </div>
            </div>
        </AppShell>
    );
}
