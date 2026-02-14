'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Scan, Activity, Wifi, Globe, MapPin } from 'lucide-react';
import { useIntelligence } from '@/context/intelligence-context';

export function OrbitalRadar() {
    const { isScanning, signals } = useIntelligence();
    const [blips, setBlips] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

    // Generate random blips for the radar
    useEffect(() => {
        const newBlips = Array.from({ length: 5 }).map((_, i) => ({
            id: i,
            x: Math.random() * 80 + 10, // 10% to 90%
            y: Math.random() * 80 + 10,
            delay: Math.random() * 2,
        }));
        setBlips(newBlips);
    }, []);

    return (
        <div className="glass rounded-2xl p-5 h-full flex flex-col relative overflow-hidden min-h-[250px] group">
            {/* Header */}
            <div className="flex justify-between items-start z-10 relative mb-4">
                <div>
                    <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-400" />
                        Live System Monitor
                    </h3>
                    <p className="text-xs text-text-muted mt-1">
                        Tracking active orbital nodes
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">ONLINE</span>
                </div>
            </div>

            {/* Radar Visualizer */}
            <div className="flex-1 relative flex items-center justify-center">
                {/* Grid Lines */}
                <div className="absolute inset-0 border border-white/[0.05] rounded-full scale-[0.8] opacity-20" />
                <div className="absolute inset-0 border border-white/[0.05] rounded-full scale-[0.5] opacity-20" />
                <div className="absolute inset-0 h-full w-px bg-white/[0.05] left-1/2 -translate-x-1/2" />
                <div className="absolute inset-0 w-full h-px bg-white/[0.05] top-1/2 -translate-y-1/2" />

                {/* Rotating Scan Line */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 w-full h-full rounded-full overflow-hidden origin-center"
                >
                    <div className="w-1/2 h-1/2 bg-gradient-to-br from-primary/40 to-transparent absolute top-0 right-0 origin-bottom-left blur-md" 
                         style={{ clipPath: 'polygon(0 100%, 100% 0, 100% 100%)' }} />
                </motion.div>

                {/* Center Core */}
                <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                    <Globe className="w-8 h-8 text-primary animate-pulse" />
                </div>

                {/* Random Blips */}
                {blips.map((blip) => (
                    <motion.div
                        key={blip.id}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ 
                            opacity: [0, 1, 0], 
                            scale: [0.5, 1.5, 0.5] 
                        }}
                        transition={{ 
                            duration: 2, 
                            repeat: Infinity, 
                            delay: blip.delay,
                            repeatDelay: 1 
                        }}
                        className="absolute w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                        style={{ left: `${blip.x}%`, top: `${blip.y}%` }}
                    />
                ))}
            </div>

            {/* Footer Stats */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-mono text-text-muted relative z-10">
                <div className="bg-white/[0.02] p-2 rounded flex justify-between items-center">
                    <span>LATENCY</span>
                    <span className="text-emerald-400">24ms</span>
                </div>
                <div className="bg-white/[0.02] p-2 rounded flex justify-between items-center">
                    <span>NODES</span>
                    <span className="text-primary-light">1,048</span>
                </div>
            </div>
            
            {/* Background Glow */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        </div>
    );
}
