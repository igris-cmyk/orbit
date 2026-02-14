'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Truck, Wrench, DollarSign, AlertTriangle, ArrowRight } from 'lucide-react';
import { useIntelligence } from '@/context/intelligence-context';

export function ImpactVisualizer() {
    const { healthScore, signals, events } = useIntelligence();
    const [flowState, setFlowState] = useState<'optimal' | 'strained' | 'critical'>('optimal');

    // Determine state based on context
    useEffect(() => {
        const criticalSignals = signals.filter(s => s.risk === 'high').length;
        if (criticalSignals > 0) {
            setFlowState('critical');
        } else if (healthScore < 80) {
            setFlowState('strained');
        } else {
            setFlowState('optimal');
        }
    }, [healthScore, signals]);

    const getStatusColor = () => {
        switch (flowState) {
            case 'optimal': return 'text-emerald-400';
            case 'strained': return 'text-amber-400';
            case 'critical': return 'text-rose-400';
            default: return 'text-emerald-400';
        }
    };

    const getGradient = () => {
        switch (flowState) {
            case 'optimal': return 'from-emerald-500/20 to-emerald-500/5';
            case 'strained': return 'from-amber-500/20 to-amber-500/5';
            case 'critical': return 'from-rose-500/20 to-rose-500/5';
            default: return 'from-emerald-500/20';
        }
    };

    return (
        <div className="glass rounded-2xl p-6 relative overflow-hidden group min-h-[160px]">
            {/* Header */}
            <div className="flex justify-between items-start mb-6 z-10 relative">
                <div>
                    <h3 className="text-sm font-semibold text-text-primary">Operational Flow</h3>
                    <p className="text-xs text-text-muted">Real-time resource-to-revenue correlation</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                    <div className={cn("px-3 py-1.5 rounded-lg border bg-white/[0.03] flex items-center gap-2", 
                        flowState === 'optimal' ? "border-emerald-500/20" :
                        flowState === 'strained' ? "border-amber-500/20" :
                        "border-rose-500/20"
                    )}>
                        <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider">Business Health</span>
                        <span className="text-sm text-text-muted">:</span>
                        <span className={cn("text-lg font-bold font-mono", getStatusColor())}>
                            {healthScore}%
                        </span>
                    </div>
                </div>
            </div>

            {/* Visualizer Graph */}
            <div className="flex items-center justify-between relative z-10">
                {/* Node 1: Resources */}
                <div className="flex flex-col items-center gap-2">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border transition-colors duration-500",
                         flowState === 'critical' ? "bg-rose-500/10 border-rose-500/30" : "bg-blue-500/10 border-blue-500/30"
                    )}>
                        <Truck className={cn("w-6 h-6", flowState === 'critical' ? "text-rose-400" : "text-blue-400")} />
                    </div>
                    <span className="text-[10px] font-medium text-text-muted">Supply Chain</span>
                </div>

                {/* Connection 1 */}
                <div className="flex-1 h-[2px] bg-white/[0.06] relative mx-2 overflow-hidden">
                    <motion.div 
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: flowState === 'critical' ? 0 : 2, repeat: Infinity, ease: "linear" }}
                        className={cn("absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent to-transparent",
                            flowState === 'critical' ? "via-rose-500" : "via-blue-500"
                        )}
                        style={{ opacity: flowState === 'critical' ? 0.2 : 1 }}
                    />
                     {flowState === 'critical' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4 text-rose-500" />
                        </div>
                    )}
                </div>

                {/* Node 2: Operations */}
                <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
                        <Wrench className="w-6 h-6 text-purple-400" />
                    </div>
                    <span className="text-[10px] font-medium text-text-muted">Fulfillment</span>
                </div>

                {/* Connection 2 */}
                <div className="flex-1 h-[2px] bg-white/[0.06] relative mx-2 overflow-hidden">
                    <motion.div 
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: flowState === 'critical' ? 0 : 2, repeat: Infinity, ease: "linear", delay: 0.5 }}
                        className={cn("absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-emerald-500 to-transparent",
                             flowState === 'critical' ? "opacity-10" : "opacity-100"
                        )}
                    />
                </div>

                {/* Node 3: Revenue */}
                <div className="flex flex-col items-center gap-2">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border transition-colors duration-500 relative overflow-hidden",
                         flowState === 'critical' ? "bg-white/[0.02] border-white/[0.06]" : "bg-emerald-500/10 border-emerald-500/30"
                    )}>
                        <DollarSign className={cn("w-6 h-6 transition-colors duration-500", 
                            flowState === 'critical' ? "text-text-muted" : "text-emerald-400"
                        )} />
                        {flowState === 'optimal' && (
                            <motion.div
                                animate={{ opacity: [0, 1, 0], scale: [1, 1.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute inset-0 bg-emerald-500/20 blur-xl"
                            />
                        )}
                    </div>
                    <span className="text-[10px] font-medium text-text-muted">Revenue</span>
                </div>
            </div>

            {/* Contextual Message */}
            <div className="mt-6 p-3 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center gap-3">
                <div className={cn("w-1 h-8 rounded-full", 
                    flowState === 'critical' ? "bg-rose-500" : "bg-emerald-500"
                )} />
                <div>
                    <p className={cn("text-xs font-medium", getStatusColor())}>
                        {flowState === 'critical' ? 'Critical Supply Bottleneck Detected' : 'Operations Running Smoothly'}
                    </p>
                    <p className="text-[10px] text-text-muted mt-0.5">
                        {flowState === 'critical' 
                            ? '$2,400 daily revenue at risk due to inventory shortages.' 
                            : 'All resources allocated securely. No projected downtime.'}
                    </p>
                </div>
            </div>

            {/* Background Gradient */}
            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 transition-colors duration-1000 pointer-events-none", getGradient())} />
        </div>
    );
}
