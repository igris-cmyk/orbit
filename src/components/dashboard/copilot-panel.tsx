'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Sparkles, Loader2, Play, CheckCircle2, ShieldCheck, Zap 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIntelligence, type Signal } from '@/context/intelligence-context';

export function CopilotPanel() {
    const { 
        isDemoMode, 
        isScanning, 
        signals, 
        resolveSignal, 
        resolveAll
    } = useIntelligence();

    const [isResolvingAll, setIsResolvingAll] = useState(false);
    const [justResolved, setJustResolved] = useState(false);

    const handleResolveAll = async () => {
        setIsResolvingAll(true);
        // Context handles the logic, we just await if it returns a promise, or just wait locally for effect
        await resolveAll();
        setIsResolvingAll(false);
        setJustResolved(true);
        setTimeout(() => setJustResolved(false), 5000);
    };

    if (!isDemoMode && signals.length === 0) {
        return (
            <div className="glass rounded-2xl p-6 h-full flex flex-col items-center justify-center text-center space-y-4 min-h-[300px]">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-primary/40" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-text-primary">Operations Copilot</h3>
                    <p className="text-sm text-text-muted max-w-[200px] mx-auto mt-2">
                        Activate Demo Mode to see Copilot in action.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="glass rounded-2xl p-0 h-full flex flex-col overflow-hidden relative min-h-[300px] border border-primary/20 shadow-glow-sm">
            {/* Header */}
            <div className="p-5 border-b border-white/5 flex items-center justify-between bg-primary/5">
                <div className="flex items-center gap-2">
                    <Sparkles className={cn("w-4 h-4 text-primary", isScanning && "animate-pulse")} />
                    <h3 className="text-sm font-bold text-text-primary tracking-wide">OPERATIONS COPILOT</h3>
                </div>
                <div className="flex items-center gap-2">
                    {/* Status Indicator */}
                    <div className={cn(
                        "w-2 h-2 rounded-full",
                        isScanning ? "bg-amber-400 animate-ping" : 
                        signals.length > 0 ? "bg-rose-500" : "bg-emerald-500"
                    )} />
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 relative">
                
                <AnimatePresence mode="wait">
                    {isScanning ? (
                        <motion.div 
                            key="scanning"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="h-full flex flex-col items-center justify-center text-center space-y-4"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse save-gpu" />
                                <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
                            </div>
                            <p className="text-sm font-medium text-primary-light animate-pulse">
                                Scanning operational signals...
                            </p>
                        </motion.div>
                    ) : signals.length > 0 ? (
                        <motion.div 
                            key="signals"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="space-y-4"
                        >
                            <div className="bg-primary/10 rounded-lg p-3 border border-primary/20 flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-primary-light">
                                    Orbit scanned {signals.length} operational signals.
                                </span>
                            </div>

                            <AnimatePresence initial={false}>
                                {signals.map((signal, i) => (
                                    <SignalItem 
                                        key={signal.id} 
                                        signal={signal} 
                                        index={i}
                                        onExecute={() => resolveSignal(signal.id)} 
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    ) : justResolved ? (
                        <motion.div 
                            key="resolved"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="h-full flex flex-col items-center justify-center text-center space-y-6"
                        >
                            <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", damping: 12 }}
                                className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40"
                            >
                                <ShieldCheck className="w-10 h-10 text-emerald-400" />
                            </motion.div>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">All Clear</h3>
                                <p className="text-sm text-text-muted">
                                    Systems stabilized. Health score updated.
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-text-muted space-y-4 opacity-50">
                            <CheckCircle2 className="w-12 h-12" />
                            <p className="text-sm">No active signals detected.</p>
                        </div>
                    )}
                </AnimatePresence>

            </div>

            {/* Footer / Resolve All */}
            {signals.length > 0 && !isScanning && (
                <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-sm absolute bottom-0 left-0 right-0 z-20">
                    <motion.button
                        layout
                        onClick={handleResolveAll}
                        disabled={isResolvingAll}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={cn(
                            "w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm tracking-wide transition-all shadow-lg",
                            isResolvingAll 
                                ? "bg-primary/20 text-primary-light cursor-wait"
                                : "bg-gradient-to-r from-primary to-accent-violet hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] text-white"
                        )}
                    >
                        {isResolvingAll ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Resolving {signals.length} Issues...
                            </>
                        ) : (
                            <>
                                <Zap className="w-4 h-4 fill-current" />
                                Resolve All High-Risk Issues
                            </>
                        )}
                    </motion.button>
                </div>
            )}
            
            {/* Overlay gradient for bottom fade if list is long */}
             <div className="absolute bottom-[80px] left-0 right-0 h-12 bg-gradient-to-t from-[var(--glass-bg)] to-transparent pointer-events-none" />
        </div>
    );
}

function SignalItem({ signal, index, onExecute }: { signal: Signal, index: number, onExecute: () => void }) {
    const [executing, setExecuting] = useState(false);

    const handleExecute = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setExecuting(true);
        await new Promise(r => setTimeout(r, 800)); // Animation delay
        onExecute();
    };

    const riskConfig = {
        high: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
        medium: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
        low: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    }[signal.risk];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
                "group relative overflow-hidden rounded-xl border p-4 transition-all hover:bg-white/[0.03]",
                riskConfig.border,
                "bg-white/[0.02]"
            )}
        >
            <div className="flex justify-between items-start gap-3 relative z-10">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={cn("text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded", riskConfig.bg, riskConfig.color)}>
                            {signal.risk} Risk
                        </span>
                        <span className="text-[10px] text-text-muted font-mono flex items-center gap-1 uppercase">
                            {signal.category}
                        </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white leading-tight mb-1">
                        {signal.title}
                    </h4>
                    <p className="text-xs text-text-muted mb-3">
                        {signal.description}
                    </p>
                    
                    <button 
                        onClick={handleExecute}
                        disabled={executing}
                        className="text-xs font-medium text-white flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                        {executing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                        {executing ? 'Executing...' : signal.action}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

// Helper icons map not really needed since we removed Icon component dependency
