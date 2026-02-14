'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
    TrendingUp, TrendingDown, ArrowRight,
    BrainCircuit, Sparkles, LineChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIntelligence, type Insight } from '@/lib/intelligence-context';

export function StrategicInsights() {
    const { insights, isDemoMode, healthScore } = useIntelligence();

    if (!isDemoMode && insights.length === 0) {
        return (
            <div className="glass rounded-2xl p-5 border-l-4 border-l-primary/60 relative overflow-hidden group min-h-[140px] flex items-center">
                <div className="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Sparkles className="w-16 h-16 text-primary" />
                </div>
                <div className="flex items-center gap-4 relative z-10 w-full">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <BrainCircuit className="w-5 h-5 text-primary-light" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-text-primary mb-1">Predictive Engine</h4>
                        <p className="text-sm text-text-secondary">
                            System learning from operational patterns...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Sort by confidence or priority
    const topInsight = insights[0];

    return (
        <div className="space-y-4">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
                <BrainCircuit className="w-3.5 h-3.5 text-accent-violet" /> Strategic Forecast
            </h3>

            <AnimatePresence mode="popLayout">
                {insights.map((insight, idx) => (
                    <InsightCard key={insight.id} insight={insight} index={idx} />
                ))}
            </AnimatePresence>
        </div>
    );
}

function InsightCard({ insight, index }: { insight: Insight; index: number }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-xl p-4 border border-white/[0.06] hover:border-primary/20 transition-colors group relative overflow-hidden"
        >
            {/* Subtle gradient bg hint */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        "p-1.5 rounded-lg",
                        insight.trend === 'down' ? "bg-rose-500/10 text-rose-400" :
                            insight.trend === 'up' ? "bg-emerald-500/10 text-emerald-400" :
                                "bg-blue-500/10 text-blue-400"
                    )}>
                        {insight.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> :
                            insight.trend === 'down' ? <TrendingDown className="w-3.5 h-3.5" /> :
                                <LineChart className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-xs font-mono text-primary-light/80">
                        {insight.confidence}% Confidence
                    </span>
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-text-muted">
                    {insight.impact} Impact
                </span>
            </div>

            <h4 className="text-sm font-medium text-text-primary mb-1">
                {insight.title}
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed mb-3">
                {insight.description}
            </p>

            <button className="text-[11px] font-medium text-primary-light hover:text-primary transition-colors flex items-center gap-1">
                View Projection <ArrowRight className="w-3 h-3" />
            </button>
        </motion.div>
    );
}
