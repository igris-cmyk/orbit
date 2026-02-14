'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, DollarSign, User, CheckCircle2, XCircle, AlertCircle, Loader2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { getBookings, createBooking } from '@/app/actions/bookings';
import { getContacts } from '@/app/actions/contacts';
import { getServices } from '@/app/actions/services';
import { getStaffWithInvites } from '@/app/actions/staff-management';
import { useSearchParams } from 'next/navigation';
import { useIntelligence } from '@/context/intelligence-context';
import { Suspense } from 'react';
import { bookings as mockBookings, contacts as mockContacts, staffMembers as mockStaff, demoStaffMembers } from '@/lib/mock-data';

interface Booking {
    id: string;
    contactId: string;
    contactName: string;
    service: string;
    staffName: string;
    scheduledAt: string;
    status: 'pending' | 'confirmed' | 'completed' | 'no-show' | 'cancelled';
    duration: number;
    price: number;
}

interface ResourceOption { id: string; name: string; }
interface ServiceOption extends ResourceOption { durationMin: number; price: number; }

const statusConfig = {
    confirmed: { label: 'Confirmed', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle2 },
    pending: { label: 'Pending', color: 'text-warning', bg: 'bg-warning/10', icon: AlertCircle },
    completed: { label: 'Completed', color: 'text-primary-light', bg: 'bg-primary/10', icon: CheckCircle2 },
    'no-show': { label: 'No Show', color: 'text-error', bg: 'bg-error/10', icon: XCircle },
    cancelled: { label: 'Cancelled', color: 'text-text-muted', bg: 'bg-white/[0.06]', icon: XCircle },
};

export default function BookingsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        }>
            <BookingsContent />
        </Suspense>
    );
}

function BookingsContent() {
    const searchParams = useSearchParams();
    const [bookingList, setBookingList] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Creation State
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        if (searchParams.get('new') === 'booking') {
            setIsCreating(true);
        }
    }, [searchParams]);

    const [contacts, setContacts] = useState<ResourceOption[]>([]);
    const [services, setServices] = useState<ServiceOption[]>([]);
    const [staffList, setStaffList] = useState<ResourceOption[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        contactId: '',
        serviceId: '',
        staffId: '',
        date: '',
        time: '',
    });

    const { isDemoMode } = useIntelligence();

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            if (isDemoMode) {
                // Load Mock Data
                setBookingList(mockBookings as any);
                setContacts(mockContacts.map(c => ({ id: c.id, name: c.name })));
                // Mock services manually since not in mock-data yet or repurpose existing logic
                setServices([
                    { id: 's1', name: 'Deep Cleaning', durationMin: 120, price: 250 },
                    { id: 's2', name: 'HVAC Maintenance', durationMin: 90, price: 180 },
                    { id: 's3', name: 'Plumbing Repair', durationMin: 60, price: 150 },
                ]);
                setStaffList(demoStaffMembers.map(s => ({ id: s.userId, name: s.name })));
            } else {
                // Load Real Data
                const [bookingsData, contactsData, servicesData, staffData] = await Promise.all([
                    getBookings(),
                    getContacts(),
                    getServices(),
                    getStaffWithInvites()
                ]);
                
                setBookingList(bookingsData);
                setContacts(contactsData.map(c => ({ id: c.id, name: c.name })));
                setServices(servicesData.map(s => ({ id: s.id, name: s.name, durationMin: s.durationMin, price: s.price })));
                setStaffList(staffData.staff.map(s => ({ id: s.userId, name: s.name }))); 
            }
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setIsLoading(false);
        }
    }

    const handleCreate = async () => {
        if (!formData.contactId || !formData.serviceId || !formData.date || !formData.time) {
            alert('Please select a client, service, date, and time before creating a booking.');
            return;
        }
        
        setIsSubmitting(true);
        try {
            // Combine date and time
            const scheduledAt = new Date(`${formData.date}T${formData.time}`);
            
            if (isDemoMode) {
                // SIMULATE SUCCESS IN DEMO MODE
                await new Promise(resolve => setTimeout(resolve, 1000)); // Fake network delay
                
                const mockBooking: Booking = {
                    id: `temp-${Date.now()}`,
                    contactId: formData.contactId,
                    contactName: contacts.find(c => c.id === formData.contactId)?.name || 'Unknown',
                    service: services.find(s => s.id === formData.serviceId)?.name || 'Service',
                    staffName: staffList.find(s => s.id === formData.staffId)?.name || 'Unassigned',
                    scheduledAt: scheduledAt.toISOString(),
                    status: 'confirmed',
                    duration: services.find(s => s.id === formData.serviceId)?.durationMin || 60,
                    price: services.find(s => s.id === formData.serviceId)?.price || 0
                };

                setBookingList(prev => [...prev, mockBooking]);
                setIsCreating(false);
                setFormData({ contactId: '', serviceId: '', staffId: '', date: '', time: '' });
                alert('Booking created successfully (Demo Mode)!');
            } else {
                // REAL SUBMISSION
                await createBooking({
                    workspaceId: '', // Handled by action session lookup
                    contactId: formData.contactId,
                    serviceId: formData.serviceId,
                    staffId: formData.staffId || undefined,
                    scheduledAt,
                    status: 'confirmed'
                });
                
                await loadData();
                setIsCreating(false);
                setFormData({ contactId: '', serviceId: '', staffId: '', date: '', time: '' });
            }
        } catch (error) {
            console.error(error);
            alert('Failed to create booking');
        } finally {
            setIsSubmitting(false);
        }
    };
    
    // Refresh data when demo mode toggles
    useEffect(() => {
        loadData();
    }, [isDemoMode]);

    const today = new Date().toDateString();
    
    // ... filtering logic ...
    const todayBookings = bookingList.filter(b => new Date(b.scheduledAt).toDateString() === today);
    const pastBookings = bookingList.filter(b => new Date(b.scheduledAt).toDateString() !== today);

    const totalRevenue = useMemo(() => 
        bookingList.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.price, 0)
    , [bookingList]);

    if (isLoading) {
        return (
            <AppShell title="Bookings" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell title="Bookings" subtitle={`${bookingList.length} total · ${todayBookings.length} today`}>
            <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Today', value: todayBookings.length, icon: CalendarIcon, color: 'from-primary/20 to-accent-violet/20' },
                        { label: 'Confirmed', value: bookingList.filter(b => b.status === 'confirmed').length, icon: CheckCircle2, color: 'from-success/20 to-success/5' },
                        { label: 'Pending', value: bookingList.filter(b => b.status === 'pending').length, icon: Clock, color: 'from-warning/20 to-warning/5' },
                        { label: 'Revenue', value: `$${totalRevenue}`, icon: DollarSign, color: 'from-primary/20 to-accent-violet/20' },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="glass rounded-2xl p-5"
                        >
                            <stat.icon className="w-5 h-5 text-text-muted mb-3" />
                            <p className="text-2xl font-bold text-text-primary font-mono">{stat.value}</p>
                            <p className="text-xs text-text-muted mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Create Dialog */}
                <AnimatePresence>
                    {isCreating && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="w-full max-w-md glass rounded-2xl p-6 border border-white/[0.08] shadow-2xl bg-[#0a0a0f]"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-semibold text-text-primary">Create Booking</h3>
                                    <button onClick={() => setIsCreating(false)} className="text-text-muted hover:text-text-primary">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5 uppercase">Client</label>
                                        <select
                                            className="w-full rounded-xl px-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] text-text-primary focus:border-primary/40 focus:outline-none"
                                            value={formData.contactId}
                                            onChange={e => setFormData(prev => ({ ...prev, contactId: e.target.value }))}
                                        >
                                            <option value="" className="bg-[#0a0a0f]">Select a Client</option>
                                            {contacts.map(c => (
                                                <option key={c.id} value={c.id} className="bg-[#0a0a0f]">{c.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5 uppercase">Service</label>
                                        <select
                                            className="w-full rounded-xl px-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] text-text-primary focus:border-primary/40 focus:outline-none"
                                            value={formData.serviceId}
                                            onChange={e => setFormData(prev => ({ ...prev, serviceId: e.target.value }))}
                                        >
                                            <option value="" className="bg-[#0a0a0f]">Select Service</option>
                                            {services.map(s => (
                                                <option key={s.id} value={s.id} className="bg-[#0a0a0f]">{s.name} (${s.price})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1.5 uppercase">Date</label>
                                            <input
                                                type="date"
                                                className="w-full rounded-xl px-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] text-text-primary focus:border-primary/40 focus:outline-none"
                                                value={formData.date}
                                                onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1.5 uppercase">Time</label>
                                            <input
                                                type="time"
                                                className="w-full rounded-xl px-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] text-text-primary focus:border-primary/40 focus:outline-none"
                                                value={formData.time}
                                                onChange={e => setFormData(prev => ({ ...prev, time: e.target.value }))}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5 uppercase">Staff (Optional)</label>
                                        <select
                                            className="w-full rounded-xl px-4 py-2.5 text-sm bg-white/[0.03] border border-white/[0.06] text-text-primary focus:border-primary/40 focus:outline-none"
                                            value={formData.staffId}
                                            onChange={e => setFormData(prev => ({ ...prev, staffId: e.target.value }))}
                                        >
                                            <option value="" className="bg-[#0a0a0f]">Any Available</option>
                                            {staffList.map(s => (
                                                <option key={s.id} value={s.id} className="bg-[#0a0a0f]">{s.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        onClick={handleCreate}
                                        disabled={isSubmitting || !formData.contactId || !formData.serviceId || !formData.date || !formData.time}
                                        className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white text-sm font-medium hover:opacity-90 transition-all shadow-glow disabled:opacity-50"
                                    >
                                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                        Create Booking
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Today's Bookings */}
                {todayBookings.length > 0 && (
                    <div>
                        <h2 className="text-sm font-semibold text-text-primary mb-4">Today</h2>
                        <div className="space-y-3">
                            {todayBookings.map((booking, i) => {
                                const config = statusConfig[booking.status] || statusConfig.pending;
                                const StatusIcon = config.icon;
                                return (
                                    <motion.div
                                        key={booking.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="glass rounded-xl p-5 hover:bg-white/[0.06] transition-colors group cursor-pointer"
                                    >
                                        {/* ... (existing item content) ... */}
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent-violet/20 flex items-center justify-center flex-shrink-0">
                                                <span className="text-sm font-bold text-primary-light">
                                                    {booking.contactName.split(' ').map(n => n[0]).join('')}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold text-text-primary">{booking.contactName}</p>
                                                    <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {config.label}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-text-secondary mt-0.5">{booking.service}</p>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-sm font-mono font-medium text-text-primary">
                                                    {new Date(booking.scheduledAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs text-text-muted mt-0.5">
                                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{booking.duration}min</span>
                                                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{booking.staffName}</span>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0 ml-4">
                                                <p className="text-sm font-mono font-semibold text-text-primary">${booking.price}</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Previous/Other Bookings */}
                <div>
                    <h2 className="text-sm font-semibold text-text-primary mb-4">
                        {todayBookings.length > 0 ? 'Upcoming & Previous' : 'All Bookings'}
                    </h2>
                    <div className="space-y-3">
                        {pastBookings.map((booking, i) => {
                            const config = statusConfig[booking.status] || statusConfig.pending;
                            const StatusIcon = config.icon;
                            return (
                                <motion.div
                                    key={booking.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.1 + i * 0.05 }}
                                    className="glass rounded-xl p-5 opacity-80 hover:opacity-100 transition-all cursor-pointer"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                                            <span className="text-sm font-bold text-text-muted">
                                                {booking.contactName.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-medium text-text-secondary">{booking.contactName}</p>
                                                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1', config.bg, config.color)}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {config.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-text-muted mt-0.5">{booking.service} · {booking.staffName}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-text-muted">
                                                {new Date(booking.scheduledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                            <p className="text-sm font-mono text-text-secondary">${booking.price}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                        {bookingList.length === 0 && (
                            <div className="glass rounded-xl p-12 text-center text-text-muted italic text-sm">
                                No bookings found. Your calendar is clear!
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
