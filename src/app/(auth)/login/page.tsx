'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { login } from '@/app/actions/auth';

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
            const result = await login({ email, password });
            const destination = result?.role === 'staff' ? '/dashboard' : '/dashboard';
            router.push(destination);
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-gradient-radial from-primary/[0.08] to-transparent blur-3xl opacity-50" />
            
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center shadow-glow">
                            <span className="text-white font-bold text-lg">O</span>
                        </div>
                        <span className="text-2xl font-bold text-text-primary tracking-tight">Orbit</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-text-primary">Welcome back</h1>
                    <p className="text-text-muted mt-2">Enter your credentials to access your dashboard</p>
                </div>

                <div className="glass rounded-3xl p-8 border border-white/[0.08] shadow-2xl">
                    <div className="p-3 mb-6 rounded-xl bg-primary/10 border border-primary/20">
                        <p className="text-xs text-primary-light text-center font-medium">
                            Demo Access:<br/>
                            Admin: demo@orbit.app / demo123<br/>
                            Staff: staff@orbit.app / demo123
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-3.5 rounded-xl bg-error/10 border border-error/20 text-error text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5 ml-1">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    placeholder="name@company.com"
                                    className="w-full glass rounded-xl pl-11 pr-4 py-3 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors placeholder:text-text-muted"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5 ml-1">
                                <label className="block text-sm font-medium text-text-secondary">Password</label>
                                <button type="button" className="text-xs text-primary-light hover:underline">Forgot password?</button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    className="w-full glass rounded-xl pl-11 pr-4 py-3 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors placeholder:text-text-muted"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white font-semibold hover:opacity-90 transition-all shadow-glow mt-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Log in
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-text-muted">
                            Don&apos;t have an account?{' '}
                            <Link href="/signup" className="text-primary-light font-medium hover:underline">
                                Start for free
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
