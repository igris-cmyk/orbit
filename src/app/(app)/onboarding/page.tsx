'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Building2, Mail, Calendar, FileText, Package,
    CheckCircle2, ArrowRight, ArrowLeft, Sparkles, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApiClient } from '@/lib/api-client';

interface Step {
    id: number;
    title: string;
    description: string;
    icon: React.ElementType;
    fields: { label: string; placeholder: string; type: string; key?: string }[];
}

const steps: Step[] = [
    {
        id: 1, title: 'Create Workspace', description: 'Name your business and choose your industry',
        icon: Building2,
        fields: [
            { label: 'Business Name', placeholder: 'e.g. Sparkle Clean Co.', type: 'text', key: 'businessName' },
            { label: 'Industry', placeholder: 'Select your industry', type: 'select', key: 'industry' },
        ],
    },
    {
        id: 2, title: 'Connect Communications', description: 'Set up your email and SMS channels',
        icon: Mail,
        fields: [
            { label: 'Business Email', placeholder: 'hello@yourbusiness.com', type: 'email', key: 'email' },
            { label: 'Business Phone', placeholder: '+1 (555) 000-0000', type: 'tel', key: 'phone' },
        ],
    },
    {
        id: 3, title: 'Configure Bookings', description: 'Add your services and set availability',
        icon: Calendar,
        fields: [
            { label: 'First Service Name', placeholder: 'e.g. Deep Cleaning', type: 'text', key: 'serviceName' },
            { label: 'Duration (minutes)', placeholder: '60', type: 'number', key: 'serviceDuration' },
        ],
    },
    {
        id: 4, title: 'Add Forms', description: 'Choose forms to send to clients automatically',
        icon: FileText,
        fields: [
            { label: 'Intake Form', placeholder: 'Enabled by default', type: 'toggle', key: 'formIntake' },
            { label: 'Feedback Survey', placeholder: 'Enabled by default', type: 'toggle', key: 'formFeedback' },
        ],
    },
    {
        id: 5, title: 'Set Up Inventory', description: 'Track supplies and get smart restock alerts',
        icon: Package,
        fields: [
            { label: 'First Item', placeholder: 'e.g. Cleaning Supplies', type: 'text', key: 'inventoryItem' },
            { label: 'Current Stock', placeholder: '50', type: 'number', key: 'inventoryStock' },
        ],
    },
];

export default function OnboardingPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        businessName: '',
        industry: '',
        email: '',
        phone: '',
        serviceName: '',
        serviceDuration: '',
        servicePrice: '100', // Default
        inventoryItem: '',
        inventoryStock: '',
    });

    const router = useRouter();

    const validateStep = () => {
        const step = steps[currentStep];
        if (!step) return false;
        for (const field of step.fields) {
            if (field.key && !formData[field.key as keyof typeof formData]) {
                // Special case for optional fields or toggles if any?
                // For now, assume text/email/tel/select are required.
                if (field.type !== 'toggle' && field.type !== 'number') {
                    // number fields like stock/duration might be optional or have defaults? 
                    // Actually duration has default logic in submit. 
                    // Let's enforce Business Name (step 0) and Email (step 1).
                    if (['businessName', 'email'].includes(field.key)) {
                        alert(`${field.label} is required`);
                        return false;
                    }
                }
            }
        }
        return true;
    };

    const handleNext = async () => {
        if (!validateStep()) return;

        setCompletedSteps(prev => new Set([...prev, currentStep]));

        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            await submitOnboarding();
        }
    };

    const submitOnboarding = async () => {
        if (!formData.businessName || !formData.email) {
            alert('Business Name and Email are required.');
            return;
        }
        setIsSubmitting(true);
        try {
            const payload = {
                businessName: formData.businessName,
                industry: formData.industry,
                email: formData.email,
                phone: formData.phone,
                services: [{
                    name: formData.serviceName || 'Standard Service',
                    durationMin: formData.serviceDuration || 60,
                    price: formData.servicePrice
                }],
                inventoryRef: formData.inventoryItem ? {
                    name: formData.inventoryItem,
                    stock: formData.inventoryStock
                } : undefined
            };

            const result = await ApiClient.post<{ workspaceId: string }>('/workspaces', payload);

            // Redirect to dashboard (in real app, we might store token/session here)
            router.push('/dashboard');
        } catch (error) {
            console.error('Onboarding failed:', error);
            // Show the actual error message from the API
            const message = error instanceof Error ? error.message : 'Failed to create workspace';
            alert(`Error: ${message}`);
            setIsSubmitting(false);
        }
    };

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBack = () => {
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    };

    const isStepAccessible = (index: number) => {
        // Step is accessible if it's the current step, or a previous step,
        // or the immediate next step if current is completed (simplified: allow navigation to any visited step + 1?
        // Better: Allow navigation only if all PREVIOUS steps are valid?
        // Simplest: Only allow clicking checked steps or current step.
        // Actually, let's just use completedSteps set.
        // But we want to allow going back freely?
        // Let's enforce: You can go to any step <= max(completedSteps) + 1
        // For now, let's strictly restrict sidebar to Prevent skipping.
        if (completedSteps.has(index)) return true;
        if (index === currentStep) return true;
        
        // Allow going to next step only if current is completed? 
        // Logic: if I am at step 0, I can click step 0.
        // If I completed 0, I can click 1.
        // So we need to calculate 'furthest reachable step'.
        // Let's simplified: Disable sidebar for future steps unless we have completed up to that point.
        // For simplicity: Only allow clicking if index <= currentStep + 1 AND previous steps are done?
        // Let's just disable sidebar navigation for "future" steps that haven't been visited/completed.
        // If I am on step 0, step 1 is disabled.
        // If I finish step 0, I am moved to step 1. Step 0 is 'completed'.
        // So I can click 0 and 1.
        
        // Find the first missing step. I can't go past it.
        // This is complex. Let's just rely on linear flow and disable sidebar skipping for now or make it read-only for progress.
        // Or just allow going back.
        return index <= Math.max(0, ...Array.from(completedSteps), currentStep);
    };

    const progress = ((completedSteps.size) / steps.length) * 100;
    const step = steps[currentStep];

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex">
            {/* Left — Progress Tracker */}
            <div className="hidden lg:flex w-[380px] border-r border-white/[0.06] flex-col p-8 glass">
                <div className="flex items-center gap-2.5 mb-12">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center">
                        <span className="text-white font-bold text-sm">O</span>
                    </div>
                    <span className="text-lg font-semibold text-text-primary tracking-tight">Orbit</span>
                </div>

                <div className="space-y-1 flex-1">
                    {steps.map((s, index) => {
                        const isCompleted = completedSteps.has(index);
                        const isCurrent = index === currentStep;
                        const accessible = isStepAccessible(index);
                        const Icon = s.icon;

                        return (
                            <button
                                key={s.id}
                                onClick={() => accessible && !isSubmitting && setCurrentStep(index)}
                                disabled={!accessible || isSubmitting}
                                className={cn(
                                    'w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all',
                                    isCurrent ? 'bg-white/[0.06] border border-white/[0.08]' :
                                        isCompleted ? 'hover:bg-white/[0.04]' : 'opacity-50 cursor-not-allowed'
                                )}
                            >
                                <div className={cn(
                                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all',
                                    isCompleted ? 'bg-success/20' :
                                        isCurrent ? 'bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08]' :
                                            'bg-white/[0.04]'
                                )}>
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-4 h-4 text-success" />
                                    ) : (
                                        <Icon className={cn('w-4 h-4', isCurrent ? 'text-primary-light' : 'text-text-muted')} />
                                    )}
                                </div>
                                <div>
                                    <p className={cn('text-sm font-medium', isCurrent || isCompleted ? 'text-text-primary' : 'text-text-muted')}>
                                        {s.title}
                                    </p>
                                    <p className="text-[11px] text-text-muted">{s.description}</p>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Progress bar */}
                <div className="mt-8">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-text-muted">Progress</span>
                        <span className="text-xs font-mono text-text-secondary">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-primary to-accent-violet rounded-full"
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                        />
                    </div>
                </div>
            </div>

            {/* Right — Step Content */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-lg">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {/* Step header */}
                            <div className="mb-8">
                                <div className="flex items-center gap-2 text-xs text-text-muted mb-3">
                                    <span className="font-mono">Step {currentStep + 1} of {steps.length}</span>
                                </div>
                                <h1 className="text-2xl font-bold text-text-primary mb-2">{step?.title}</h1>
                                <p className="text-sm text-text-secondary">{step?.description}</p>
                            </div>

                            {/* Fields */}
                            <div className="space-y-5 mb-8">
                                {step?.fields.map((field) => (
                                    <div key={field.label}>
                                        <label className="block text-sm font-medium text-text-secondary mb-2">
                                            {field.label}
                                        </label>
                                        {field.type === 'toggle' ? (
                                            <div className="flex items-center justify-between glass rounded-xl px-4 py-3">
                                                <span className="text-sm text-text-primary">{field.placeholder}</span>
                                                <div className="w-10 h-6 bg-success/20 rounded-full flex items-center p-0.5">
                                                    <div className="w-5 h-5 bg-success rounded-full ml-auto" />
                                                </div>
                                            </div>
                                        ) : field.type === 'select' ? (
                                            <select
                                                className="w-full rounded-xl px-4 py-3 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors"
                                                style={{ backgroundColor: '#1a1a2e' }}
                                                value={formData[field.key as keyof typeof formData] || ''}
                                                onChange={(e) => updateField(field.key!, e.target.value)}
                                            >
                                                <option value="" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>Select your industry</option>
                                                <option value="cleaning" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>Cleaning Services</option>
                                                <option value="hvac" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>HVAC &amp; Plumbing</option>
                                                <option value="wellness" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>Wellness &amp; Spa</option>
                                                <option value="landscaping" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>Landscaping</option>
                                                <option value="general" style={{ backgroundColor: '#1a1a2e', color: '#e2e8f0' }}>General Services</option>
                                            </select>
                                        ) : (
                                            <input
                                                type={field.type}
                                                placeholder={field.placeholder}
                                                value={formData[field.key as keyof typeof formData] || ''}
                                                onChange={(e) => updateField(field.key!, e.target.value)}
                                                className="w-full glass rounded-xl px-4 py-3 text-sm text-text-primary bg-transparent border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors placeholder:text-text-muted"
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3">
                                {currentStep > 0 && (
                                    <button
                                        onClick={handleBack}
                                        disabled={isSubmitting}
                                        className="flex items-center gap-2 px-5 py-3 rounded-xl glass border border-white/[0.06] text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-white/[0.06] transition-all disabled:opacity-50"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back
                                    </button>
                                )}
                                <button
                                    onClick={handleNext}
                                    disabled={isSubmitting}
                                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white text-sm font-medium hover:opacity-90 transition-all shadow-glow disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <>
                                            Launching...
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        </>
                                    ) : currentStep === steps.length - 1 ? (
                                        <>
                                            Launch Orbit
                                            <Sparkles className="w-4 h-4" />
                                        </>
                                    ) : (
                                        <>
                                            Continue
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
