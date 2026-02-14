'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AlertOctagon, CheckCircle2, ChevronRight, Zap,
    Shield, ArrowRight, Loader2, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIntelligence, type Signal } from '@/lib/intelligence-context';

export function CopilotPanel() {
    const {
        signals, isScanning, resolveSignal, resolveAll,
        healthScore, isDemoMode
    } = useIntelligence();

    const [isResolvingAll, setIsResolvingAll] = useState(false);

    const highRiskCount = signals.filter(s => s.risk === 'high').length;
    const totalSignals = signals.length;

    const handleResolveAll = async () => {
        setIsResolvingAll(true);
        await resolveAll();
        setIsResolvingAll(false);
    };

    if (!isDemoMode && totalSignals === 0) {
        return (
            <div className="glass rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-3 h-[400px]">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Shield className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary">Systems Nominal</h3>
                <p className="text-sm text-text-muted max-w-[200px]">
                    No immediate operational risks detected.
                </p>
                <div className="text-xs text-emerald-400 font-mono mt-4">
                    HEALTH SCORE: {healthScore}/100
                </div>
            </div>
        );
    }

    if (isScanning) {
        return (
            <div className="glass rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4 h-[400px]">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                    </div>
                </div>
                <h3 className="text-lg font-medium text-text-primary animate-pulse">
                    Scanning Operational Signals...
                </h3>
            </div>
        );
    }

    return (
        <div className="glass rounded-2xl p-5 flex flex-col h-[400px]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Zap className="w-4 h-4 text-primary-light" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-text-primary leading-none">Operations Copilot</h3>
                        <p className="text-[10px] text-text-muted mt-1">
                            {totalSignals} active signals
                        </p>
                    </div>
                </div>
                {highRiskCount > 1 && (
                    <button
                        onClick={handleResolveAll}
                        disabled={isResolvingAll}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary-light text-xs font-medium hover:bg-primary/20 transition-all disabled:opacity-50"
                    >
                        {isResolvingAll ? (
                            <>
                                <Loader2 className="w-3 h-3 animate-spin" /> Resolving...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-3 h-3 group-hover:text-amber-300 transition-colors" /> Resolve All
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Signal List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                <AnimatePresence mode="popLayout">
                    {signals.map((signal) => (
                        <SignalCard
                            key={signal.id}
                            signal={signal}
                            onResolve={() => resolveSignal(signal.id)}
                        />
                    ))}
                    {signals.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="h-full flex flex-col items-center justify-center text-text-muted opacity-50"
                        >
                            <CheckCircle2 className="w-10 h-10 mb-2" />
                            <p className="text-sm">All clear</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function SignalCard({ signal, onResolve }: { signal: Signal; onResolve: () => void }) {
    const riskColors = {
        high: 'border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10',
        medium: 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10',
        low: 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10'
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn(
                'group rounded-xl border p-3 transition-all relative overflow-hidden',
                riskColors[signal.risk]
            )}
        >
            <div className="flex justify-between items-start gap-3 relative z-10">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md",
                            signal.risk === 'high' ? "bg-rose-500/20 text-rose-400" :
                                signal.risk === 'medium' ? "bg-amber-500/20 text-amber-400" :
                                    "bg-blue-500/20 text-blue-400"
                        )}>
                            {signal.risk} Risk
                        </span>
                        <h4 className="text-sm font-medium text-text-primary truncate">
                            {signal.title}
                        </h4>
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed mb-2">
                        {signal.description}
                    </p>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onResolve();
                        }}
                        className="flex items-center gap-1.5 text-[10px] font-semibold text-text-primary bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/5 transition-all group-hover:border-white/10"
                    >
                        <span>{signal.action}</span>
                        <ArrowRight className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
