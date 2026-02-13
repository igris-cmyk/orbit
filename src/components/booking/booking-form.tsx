
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, CheckCircle2, ArrowRight, ArrowLeft, Clock, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, addDays, startOfToday } from 'date-fns';

interface Service {
    id: string;
    name: string;
    durationMin: number;
    price: number;
}

interface Workspace {
    id: string;
    name: string;
    industry: string | null;
    services: Service[];
}

export default function BookingForm({ workspace }: { workspace: Workspace }) {
    const [step, setStep] = useState(1);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [contact, setContact] = useState({ name: '', email: '', phone: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingComplete, setBookingComplete] = useState(false);

    // Mock availability logic
    const today = startOfToday();
    const next7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i + 1)); // Start from tomorrow
    const timeSlots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

    const handleNext = async () => {
        if (step === 3) {
            await submitBooking();
        } else {
            setStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        setStep((prev) => prev - 1);
    };

    const submitBooking = async () => {
        setIsSubmitting(true);
        try {
            if (!selectedService || !selectedDate || !selectedTime) return;

            // Combine date and time
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const scheduledAt = new Date(selectedDate);
            scheduledAt.setHours(hours, minutes, 0, 0);

            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    workspaceId: workspace.id,
                    serviceId: selectedService.id,
                    scheduledAt: scheduledAt.toISOString(),
                    contactName: contact.name,
                    contactEmail: contact.email,
                    contactPhone: contact.phone,
                }),
            });

            if (res.ok) {
                setBookingComplete(true);
            } else {
                alert('Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error(error);
            alert('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (bookingComplete) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md mx-auto text-center py-12"
            >
                <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                </div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">Booking Confirmed!</h2>
                <p className="text-text-secondary mb-8">
                    Thanks {contact.name.split(' ')[0]}! We've sent a confirmation email to {contact.email}.
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 rounded-xl glass border border-white/[0.1] text-text-primary hover:bg-white/[0.05] transition-colors"
                >
                    Book Another
                </button>
            </motion.div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            {/* Progress Header */}
            <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-violet flex items-center justify-center text-white font-bold text-sm">
                        {workspace.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold text-text-primary">{workspace.name}</h1>
                        <p className="text-xs text-text-muted">{workspace.industry || 'Service Booking'}</p>
                    </div>
                </div>
                <div className="text-xs font-mono text-text-muted">
                    Step {step} of 3
                </div>
            </div>

            {/* Form Content */}
            <div className="glass rounded-3xl p-8 min-h-[400px] flex flex-col relative overflow-hidden">
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex-1 flex flex-col"
                        >
                            <h2 className="text-xl font-semibold text-text-primary mb-6">Select a Service</h2>
                            <div className="space-y-3">
                                {workspace.services.map((service) => (
                                    <button
                                        key={service.id}
                                        onClick={() => setSelectedService(service)}
                                        className={cn(
                                            "w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group",
                                            selectedService?.id === service.id
                                                ? "bg-primary/10 border-primary/50"
                                                : "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]"
                                        )}
                                    >
                                        <div>
                                            <p className={cn("font-medium", selectedService?.id === service.id ? "text-primary-light" : "text-text-primary")}>
                                                {service.name}
                                            </p>
                                            <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {service.durationMin} mins
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono text-sm text-text-secondary">${service.price}</span>
                                            <div className={cn(
                                                "w-5 h-5 rounded-full border flex items-center justify-center transition-colors",
                                                selectedService?.id === service.id
                                                    ? "border-primary bg-primary text-white"
                                                    : "border-white/[0.2]"
                                            )}>
                                                {selectedService?.id === service.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex-1 flex flex-col"
                        >
                            <h2 className="text-xl font-semibold text-text-primary mb-6">Select Date & Time</h2>

                            {/* Date Selector */}
                            <div className="mb-6">
                                <label className="text-xs text-text-muted mb-2 block uppercase tracking-wider">Date</label>
                                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                                    {next7Days.map((date) => {
                                        const isSelected = selectedDate?.toDateString() === date.toDateString();
                                        return (
                                            <button
                                                key={date.toISOString()}
                                                onClick={() => {
                                                    setSelectedDate(date);
                                                    setSelectedTime(null);
                                                }}
                                                className={cn(
                                                    "flex-shrink-0 w-16 h-20 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all",
                                                    isSelected
                                                        ? "bg-primary/20 border-primary/50 text-white"
                                                        : "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] text-text-secondary"
                                                )}
                                            >
                                                <span className="text-xs font-medium">{format(date, 'EEE')}</span>
                                                <span className="text-lg font-bold">{format(date, 'd')}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Time Selector */}
                            <div className="flex-1">
                                <label className="text-xs text-text-muted mb-2 block uppercase tracking-wider">Time</label>
                                {!selectedDate ? (
                                    <div className="text-sm text-text-muted italic py-4">Please select a date first</div>
                                ) : (
                                    <div className="grid grid-cols-3 gap-3">
                                        {timeSlots.map((time) => (
                                            <button
                                                key={time}
                                                onClick={() => setSelectedTime(time)}
                                                className={cn(
                                                    "py-2 px-3 rounded-lg border text-sm font-mono transition-all",
                                                    selectedTime === time
                                                        ? "bg-primary/20 border-primary/50 text-white"
                                                        : "bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06] text-text-secondary"
                                                )}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex-1 flex flex-col"
                        >
                            <h2 className="text-xl font-semibold text-text-primary mb-6">Your Details</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-text-secondary mb-1.5">Full Name</label>
                                    <input
                                        type="text"
                                        value={contact.name}
                                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                                        placeholder="Jane Doe"
                                        className="w-full glass rounded-xl px-4 py-3 bg-transparent border border-white/[0.1] focus:border-primary/50 focus:outline-none text-text-primary placeholder:text-text-muted transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-text-secondary mb-1.5">Email Address</label>
                                    <input
                                        type="email"
                                        value={contact.email}
                                        onChange={(e) => setContact({ ...contact, email: e.target.value })}
                                        placeholder="jane@example.com"
                                        className="w-full glass rounded-xl px-4 py-3 bg-transparent border border-white/[0.1] focus:border-primary/50 focus:outline-none text-text-primary placeholder:text-text-muted transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-text-secondary mb-1.5">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={contact.phone}
                                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                                        placeholder="(555) 123-4567"
                                        className="w-full glass rounded-xl px-4 py-3 bg-transparent border border-white/[0.1] focus:border-primary/50 focus:outline-none text-text-primary placeholder:text-text-muted transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="mt-6 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-text-secondary">
                                <div className="flex justify-between mb-1">
                                    <span>{selectedService?.name}</span>
                                    <span className="font-mono">${selectedService?.price}</span>
                                </div>
                                <div className="flex justify-between text-xs text-text-muted">
                                    <span>{selectedDate && format(selectedDate, 'MMM d, yyyy')} at {selectedTime}</span>
                                    <span>{selectedService?.durationMin} mins</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between">
                    {step > 1 ? (
                        <button
                            onClick={handleBack}
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/[0.06] transition-colors disabled:opacity-50"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                    ) : (
                        <div />
                    )}

                    <button
                        onClick={handleNext}
                        disabled={
                            (step === 1 && !selectedService) ||
                            (step === 2 && (!selectedDate || !selectedTime)) ||
                            (step === 3 && (!contact.name || !contact.email || isSubmitting))
                        }
                        className={cn(
                            "flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white font-medium hover:opacity-90 transition-all shadow-glow disabled:opacity-50 disabled:cursor-not-allowed",
                            isSubmitting && "animate-pulse"
                        )}
                    >
                        {isSubmitting ? (
                            'Confirming...'
                        ) : step === 3 ? (
                            <>Confirm Booking <CheckCircle2 className="w-4 h-4" /></>
                        ) : (
                            <>Continue <ArrowRight className="w-4 h-4" /></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
