'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, ArrowRight, Activity, CalendarDays, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIntelligence } from '@/context/intelligence-context';

export function StrategicInsights() {
    const { isDemoMode, insights, healthScore } = useIntelligence();
    const [isSimulating, setIsSimulating] = useState(false);
    const [simulationResult, setSimulationResult] = useState<{
        prediction: string;
        impact: string;
        confidence: number;
    } | null>(null);

    // Get the most relevant insight (top of the list or based on logic)
    const activeInsight = useMemo(() => {
        if (!isDemoMode || insights.length === 0) {
            return {
                title: "Operational Efficiency",
                description: "System running at optimal levels.",
                confidence: 100,
                trend: "stable"
            };
        }
        return insights[0];
    }, [isDemoMode, insights]);

    const handleSimulate = async () => {
        setIsSimulating(true);
        // Cinematic simulation delay
        await new Promise(r => setTimeout(r, 2500));
        
        setSimulationResult({
            prediction: "Projected Revenue: $12.5k (+15%)",
            impact: "Staff load will peak at 98% on Friday.",
            confidence: 94
        });
        
        setIsSimulating(false);
    };

    return (
        <div className="glass rounded-2xl p-5 border-l-4 border-l-primary/60 relative overflow-hidden group min-h-[160px]">
            <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles className="w-16 h-16 text-primary" />
            </div>

            <div className="flex flex-col gap-4 relative z-10">
                {/* Header / Insight */}
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center flex-shrink-0 animate-pulse-slow">
                        <Sparkles className="w-5 h-5 text-primary-light" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-semibold text-text-primary">Strategic Insight</h4>
                            {isDemoMode && (
                                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded">
                                    {activeInsight.confidence}% Confidence
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-text-secondary leading-relaxed max-w-md">
                            {activeInsight.description}
                        </p>
                    </div>
                </div>

                {/* Simulation / Action Area */}
                {isDemoMode && (
                    <div className="mt-2 pl-14">
                        {!simulationResult ? (
                            <button 
                                onClick={handleSimulate}
                                disabled={isSimulating}
                                className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-muted hover:text-white transition-colors"
                            >
                                {isSimulating ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                                        Simulating Next 7 Days...
                                    </>
                                ) : (
                                    <>
                                        <CalendarDays className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                                        Simulate Next 7 Days
                                    </>
                                )}
                            </button>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white/5 rounded-lg p-3 border border-white/10"
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3" /> Growth Detected
                                    </span>
                                    <button 
                                        onClick={() => setSimulationResult(null)}
                                        className="text-[10px] text-text-muted hover:text-white"
                                    >
                                        RESET
                                    </button>
                                </div>
                                <p className="text-sm font-medium text-white">{simulationResult.prediction}</p>
                                <p className="text-xs text-text-muted">{simulationResult.impact}</p>
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Custom CSS for slow pulse if needed, or stick to tailwind
