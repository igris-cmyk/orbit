'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, FileText, Package, Bell, MessageSquare, BarChart3, Zap, Shield, Clock, Users, CheckCircle2, User } from 'lucide-react';

// ---- Animated Word Cycle ----
const words = ['service business', 'cleaning company', 'repair service', 'wellness studio', 'field operations'];

function AnimatedHeadline() {
    const [currentWord, setCurrentWord] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentWord((prev) => (prev + 1) % words.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <h1 className="text-display max-w-4xl text-center text-balance">
            Run your entire{' '}
            <span className="relative inline-block">
                <motion.span
                    key={words[currentWord]}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                    className="gradient-text"
                >
                    {words[currentWord]}
                </motion.span>
            </span>{' '}
            from one calm command center.
        </h1>
    );
}

// ---- Floating Event Card ----
function FloatingCard({ title, subtitle, icon: Icon, delay, className }: {
    title: string; subtitle: string; icon: React.ElementType; delay: number; className?: string
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            className={`glass rounded-2xl p-4 shadow-glass ${className}`}
        >
            <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4 + delay, ease: 'easeInOut', repeat: Infinity }}
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-primary-light" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-text-primary">{title}</p>
                        <p className="text-xs text-text-muted">{subtitle}</p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ---- Product Story Step ----
function StoryStep({ step, title, description, icon: Icon, index }: {
    step: string; title: string; description: string; icon: React.ElementType; index: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            className="flex gap-6 items-start"
        >
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-primary-light" />
                </div>
                {index < 6 && <div className="w-px h-16 bg-gradient-to-b from-white/[0.1] to-transparent mt-3" />}
            </div>
            <div className="pt-1">
                <p className="text-overline text-primary-light uppercase tracking-wider mb-1">{step}</p>
                <h3 className="text-lg font-semibold text-text-primary mb-1">{title}</h3>
                <p className="text-sm text-text-secondary max-w-md">{description}</p>
            </div>
        </motion.div>
    );
}

// ---- Feature Card ----
function FeatureCard({ title, description, icon: Icon, index }: {
    title: string; description: string; icon: React.ElementType; index: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="glass rounded-2xl p-6 hover:bg-white/[0.06] transition-all duration-300 group"
        >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6 text-primary-light" />
            </div>
            <h3 className="text-base font-semibold text-text-primary mb-2">{title}</h3>
            <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
        </motion.div>
    );
}

// ---- MAIN LANDING PAGE ----
export default function LandingPage() {
    const { scrollYProgress } = useScroll();
    const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);

    return (
        <div className="min-h-screen bg-[#0a0a0f] overflow-hidden">
            {/* ===== NAVBAR ===== */}
            <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/[0.04]">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center">
                            <span className="text-white font-bold text-sm">O</span>
                        </div>
                        <span className="text-lg font-semibold text-text-primary tracking-tight">Orbit</span>
                    </Link>
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-sm text-text-secondary hover:text-text-primary transition-colors">Features</a>
                        <a href="#how-it-works" className="text-sm text-text-secondary hover:text-text-primary transition-colors">How It Works</a>
                        <a href="#pricing" className="text-sm text-text-secondary hover:text-text-primary transition-colors">Pricing</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/dashboard" className="text-sm text-text-secondary hover:text-text-primary transition-colors px-4 py-2">
                            Log in
                        </Link>
                        <Link
                            href="/onboarding"
                            className="text-sm font-medium px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* ===== HERO ===== */}
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-16">
                {/* Gradient mesh background */}
                <motion.div style={{ y: bgY }} className="absolute inset-0 mesh-gradient opacity-60" />
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-gradient-radial from-primary/[0.08] to-transparent blur-3xl" />

                <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-white/[0.08] mb-8"
                    >
                        <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                        <span className="text-xs font-medium text-text-secondary">Now in public beta</span>
                    </motion.div>

                    <AnimatedHeadline />

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="text-body-lg text-text-secondary max-w-2xl mx-auto mt-6 mb-10 text-balance"
                    >
                        Replace disconnected tools with a unified platform. Leads, inbox, bookings, forms, inventory, and alerts — all in one place. Your customers never need to log in.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="flex items-center justify-center gap-4"
                    >
                        <Link
                            href="/onboarding"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white font-medium hover:opacity-90 transition-all shadow-glow text-sm"
                        >
                            Start for free
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass border border-white/[0.08] text-text-secondary hover:text-text-primary hover:bg-white/[0.06] transition-all text-sm font-medium"
                        >
                            View demo
                        </Link>
                    </motion.div>

                    {/* Floating cards */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-20 max-w-4xl mx-auto px-4">
                        <FloatingCard
                            title="New Booking"
                            subtitle="Sarah M. — Deep Cleaning, 9 AM"
                            icon={Calendar}
                            delay={0.8}
                        />
                        <FloatingCard
                            title="Form Completed"
                            subtitle="Emily C. — Intake Form"
                            icon={FileText}
                            delay={1.1}
                            className="sm:mt-6"
                        />
                        <FloatingCard
                            title="Inventory Alert"
                            subtitle="Gloves — 3 days remaining"
                            icon={Package}
                            delay={1.4}
                        />
                    </div>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2"
                >
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-6 h-10 rounded-full border-2 border-white/[0.15] flex items-start justify-center p-1.5"
                    >
                        <div className="w-1.5 h-3 rounded-full bg-white/30" />
                    </motion.div>
                </motion.div>
            </section>

            {/* ===== HOW IT WORKS — SYSTEM STORY (Sticky Scroll) ===== */}
            <section id="how-it-works" className="py-32 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-24"
                    >
                        <p className="text-overline text-primary-light uppercase tracking-wider mb-3">The Workflow</p>
                        <h2 className="text-headline text-text-primary mb-4">One fluid motion.</h2>
                        <p className="text-body-lg text-text-secondary max-w-xl mx-auto">
                            Watch how a single customer interaction ripples through your entire operation automatically.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 relative">
                        {/* LEFT: Text Content (Scrollable) */}
                        <div className="space-y-40 py-20">
                            {[
                                {
                                    step: '01', title: 'The Capture',
                                    desc: 'A customer books a service online. No phone tag. No missed calls. Orbit captures the lead instantly.',
                                    highlight: 'Lead Generated'
                                },
                                {
                                    step: '02', title: 'The Automation',
                                    desc: 'Confirmation emails and intake forms are sent immediately. The calendar is blocked. Staff are notified.',
                                    highlight: 'Workflows Triggered'
                                },
                                {
                                    step: '03', title: 'The Service',
                                    desc: 'Your team completes the job. They use the mobile app to check off tasks and log materials used.',
                                    highlight: 'Job Completed'
                                },
                                {
                                    step: '04', title: 'The Intelligence',
                                    desc: 'Inventory is deducted automatically. Revenue is booked. If stock is low, Orbit warns you before you run out.',
                                    highlight: 'Business Updated'
                                },
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ margin: "-20% 0px -50% 0px" }}
                                    transition={{ duration: 0.5 }}
                                    className="flex gap-6 group"
                                >
                                    <span className="text-4xl font-mono font-bold text-white/10 group-hover:text-primary/20 transition-colors">
                                        {item.step}
                                    </span>
                                    <div>
                                        <h3 className="text-2xl font-bold text-text-primary mb-3 group-hover:text-primary-light transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="text-lg text-text-secondary leading-relaxed max-w-md">
                                            {item.desc}
                                        </p>
                                        <div className="mt-4 inline-flex items-center gap-2 text-xs font-mono text-primary-light/80 uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
                                            <Zap className="w-3 h-3" /> {item.highlight}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* RIGHT: Visuals (Sticky) */}
                        <div className="hidden lg:block relative h-full">
                            <div className="sticky top-1/4 h-[500px] w-full">
                                <div className="relative w-full h-full glass-strong rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center p-8">
                                    {/* Abstract System Visualization */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5" />

                                    {/* Central Hub */}
                                    <div className="relative z-10 w-full max-w-sm aspect-square bg-slate-900/50 rounded-full border border-white/5 flex items-center justify-center backdrop-blur-sm">
                                        <div className="absolute inset-0 rounded-full border border-dashed border-white/10 animate-[spin_60s_linear_infinite]" />
                                        <div className="absolute inset-8 rounded-full border border-white/5 animate-[spin_40s_linear_infinite_reverse]" />

                                        {/* Floating Nodes */}
                                        <motion.div
                                            animate={{
                                                y: [0, -10, 0],
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{ duration: 4, repeat: Infinity }}
                                            className="absolute top-0 px-4 py-2 glass rounded-xl text-xs font-medium text-white flex items-center gap-2"
                                        >
                                            <User className="w-3 h-3 text-emerald-400" /> New Customer
                                        </motion.div>

                                        <motion.div
                                            animate={{
                                                x: [0, 10, 0],
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                                            className="absolute right-0 px-4 py-2 glass rounded-xl text-xs font-medium text-white flex items-center gap-2"
                                        >
                                            <Calendar className="w-3 h-3 text-blue-400" /> Booking
                                        </motion.div>

                                        <motion.div
                                            animate={{
                                                y: [0, 10, 0],
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{ duration: 4.5, repeat: Infinity, delay: 2 }}
                                            className="absolute bottom-0 px-4 py-2 glass rounded-xl text-xs font-medium text-white flex items-center gap-2"
                                        >
                                            <Package className="w-3 h-3 text-amber-400" /> Inventory
                                        </motion.div>

                                        <motion.div
                                            animate={{
                                                x: [0, -10, 0],
                                                opacity: [0.5, 1, 0.5]
                                            }}
                                            transition={{ duration: 5.5, repeat: Infinity, delay: 0.5 }}
                                            className="absolute left-0 px-4 py-2 glass rounded-xl text-xs font-medium text-white flex items-center gap-2"
                                        >
                                            <Bell className="w-3 h-3 text-rose-400" /> Alert
                                        </motion.div>

                                        {/* Core Logo */}
                                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center shadow-glow">
                                            <span className="text-3xl font-bold text-white">O</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== FEATURES GRID ===== */}
            <section id="features" className="py-32 relative">
                <div className="absolute inset-0 mesh-gradient opacity-30" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-20"
                    >
                        <p className="text-overline text-primary-light uppercase tracking-wider mb-3">Features</p>
                        <h2 className="text-headline text-text-primary mb-4">Everything you need. Nothing you don&apos;t.</h2>
                        <p className="text-body-lg text-text-secondary max-w-xl mx-auto">
                            Built for service businesses that value clarity over complexity.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[
                            { title: 'Unified Inbox', description: 'Email and SMS in one thread per contact. When staff replies, automation pauses.', icon: MessageSquare },
                            { title: 'Smart Bookings', description: 'Clients book online. Staff gets assigned. Reminders go out. No back-and-forth.', icon: Calendar },
                            { title: 'Automated Forms', description: 'Send intake forms, checklists, and surveys at exactly the right moment.', icon: FileText },
                            { title: 'Live Inventory', description: 'Track supplies in real-time. Get predictive alerts before you run out.', icon: Package },
                            { title: 'Intelligent Alerts', description: '"Gloves will run out in 3 days" — not just "stock low." Context matters.', icon: Bell },
                            { title: 'Automation Engine', description: 'Visual flows that connect contacts, bookings, forms, and reminders.', icon: Zap },
                            { title: 'Business Health Score', description: 'One number that tells you how your operation is performing. Updated live.', icon: Shield },
                            { title: 'Activity Timeline', description: 'Every event logged chronologically. Full visibility into your operations.', icon: Clock },
                            { title: 'Staff Management', description: 'Assign bookings, track availability, and monitor performance in one view.', icon: Users },
                        ].map((feature, index) => (
                            <FeatureCard key={feature.title} {...feature} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== CTA ===== */}
            <section className="py-32 relative">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="glass rounded-3xl p-16 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 mesh-gradient opacity-40" />
                        <div className="relative z-10">
                            <h2 className="text-headline text-text-primary mb-4">Ready to simplify your operations?</h2>
                            <p className="text-body-lg text-text-secondary max-w-lg mx-auto mb-8">
                                Join service businesses that replaced 5+ tools with one calm platform.
                            </p>
                            <Link
                                href="/onboarding"
                                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white font-medium hover:opacity-90 transition-all shadow-glow-lg text-base"
                            >
                                Get started — it&apos;s free
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ===== FOOTER ===== */}
            <footer className="py-12 border-t border-white/[0.04]">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center">
                            <span className="text-white font-bold text-[10px]">O</span>
                        </div>
                        <span className="text-sm font-medium text-text-secondary">Orbit</span>
                    </div>
                    <p className="text-xs text-text-muted">© 2026 Orbit. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-text-muted hover:text-text-secondary transition-colors">Privacy</a>
                        <a href="#" className="text-xs text-text-muted hover:text-text-secondary transition-colors">Terms</a>
                        <a href="#" className="text-xs text-text-muted hover:text-text-secondary transition-colors">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
