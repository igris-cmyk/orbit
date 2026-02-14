'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Play, Square, Volume2 } from 'lucide-react';
import { useIntelligence } from '@/context/intelligence-context';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { dashboardStats, demoStats } from '@/lib/mock-data';

export function MorningBriefing() {
    const { healthScore, signals, events, isDemoMode } = useIntelligence();
    const [isPlaying, setIsPlaying] = useState(false);
    const [isSupported, setIsSupported] = useState(false);

    useEffect(() => {
        setIsSupported('speechSynthesis' in window);
    }, []);

    const [userName, setUserName] = useState<string>("Noah");

    useEffect(() => {
        // Fetch user name
        import('@/app/actions/auth').then(async ({ getSession }) => {
            const session = await getSession();
            if (session?.name) {
                 setUserName(session.name.split(' ')[0]);
            }
        });
    }, []);

    const generateScript = () => {
        // Get time-based greeting
        const hour = new Date().getHours();
        const timeGreeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
        const greeting = `${timeGreeting}, ${userName}.`;

        // Get dynamic stats
        const { revenueToday, todayBookings } = isDemoMode ? demoStats : dashboardStats;
        
        let status = "";
        let risks = "";
        let action = "";

        if (healthScore >= 90) {
            status = `Operations are peak. You have generated $${revenueToday} in revenue today from ${todayBookings} bookings.`;
            risks = "All systems nominal.";
            action = "You are on track to exceed weekly targets.";
        } else if (healthScore >= 70) {
            status = `Business is stable with $${revenueToday} in revenue.`;
            const criticalCount = signals.filter(s => s.risk === 'high').length;
            risks = `However, I have detected ${criticalCount} critical inventory alerts requiring attention.`;
            action = "Recommended action: Reorder low-stock items to prevent service disruption.";
        } else {
             status = "Critical system alert.";
             const criticalCount = signals.filter(s => s.risk === 'high').length;
            risks = `${criticalCount} resource bottlenecks are blocking potential revenue.`;
            action = "Immediate action required: Restock critical inventory now.";
        }

        const text = `${greeting} ${status} ${risks} ${action}`;
        const utterance = new SpeechSynthesisUtterance(text);
        return utterance;
    };

    const handlePlay = () => {
        if (typeof window !== 'undefined' && !window.speechSynthesis) {
            toast.error("Text-to-Speech not supported");
            return;
        }

        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            return;
        }

        const utterance = generateScript();
        
        // Select a good voice (prefer Male)
        const voices = window.speechSynthesis.getVoices();
        
        // Priority: Explicit "Male" in name -> Default en-US -> First English
        const preferredVoice = voices.find(v => v.name.includes('Male') && v.lang.startsWith('en')) || 
                             voices.find(v => v.lang === 'en-US' && !v.name.includes('Female')) ||
                             voices.find(v => v.lang === 'en-US');
        
        if (preferredVoice) utterance.voice = preferredVoice;
        
        // Lower pitch slightly for a more authoritative tone
        utterance.rate = 1.0;
        utterance.pitch = 0.9;
        
        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);

        window.speechSynthesis.speak(utterance);
    };

    if (!isSupported) return null;

    return (
        <button
            onClick={handlePlay}
            className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all relative overflow-hidden group",
                isPlaying 
                    ? "bg-primary/20 border-primary/40 text-primary-light" 
                    : "bg-white/[0.03] border-white/[0.06] text-text-muted hover:text-text-primary hover:bg-white/[0.06]"
            )}
        >
            {/* Animated Waveform Background */}
            {isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center gap-[2px] opacity-30 pointer-events-none bg-primary/10">
                    {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((n, i) => (
                        <motion.div
                            key={i}
                            animate={{ height: [8, 24, 8] }}
                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
                            className="w-[2px] bg-primary rounded-full"
                        />
                    ))}
                </div>
            )}

            <div className="flex items-center gap-2 relative z-10">
                {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                <span className="text-xs font-medium">
                    {isPlaying ? "Playing Briefing..." : "Morning Briefing"}
                </span>
            </div>
        </button>
    );
}
