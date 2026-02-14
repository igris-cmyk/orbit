'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getServiceBySlug, getAvailableSlots, createPublicBooking } from '@/app/actions/public-booking';
import { toast } from 'sonner';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function BookingPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [step, setStep] = useState<'date' | 'time' | 'details' | 'confirmation'>('date');
    const [service, setService] = useState<any>(null);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: ''
    });

    // 1. Fetch Service Details
    useEffect(() => {
        if (!slug) return;
        getServiceBySlug(slug)
            .then(data => {
                setService(data);
                setIsLoading(false);
            })
            .catch(() => {
                toast.error('Service not found');
                setIsLoading(false);
            });
    }, [slug]);

    // 2. Fetch Slots when Date Changes
    useEffect(() => {
        if (!service || !selectedDate) return;
        
        const fetchSlots = async () => {
             // Reset slot selection if date changes
             setSelectedSlot(null);
             if (step === 'time') { // Maintain flow if already on time step? 
                 // Actually, usually you create a seamless flow. Let's just fetch.
             }

             const dateStr = format(selectedDate, 'yyyy-MM-dd');
             try {
                 const slots = await getAvailableSlots(service.id, dateStr);
                 setAvailableSlots(slots);
             } catch (error) {
                 console.error(error);
                 toast.error('Failed to load slots');
             }
        };

        fetchSlots();
    }, [selectedDate, service]);


    const handleBook = async () => {
        if (!selectedDate || !selectedSlot) return;

        setIsSubmitting(true);
        try {
            // Construct ISO date: YYYY-MM-DDTHH:mm:00
            const dateStr = format(selectedDate, 'yyyy-MM-dd');
            const scheduledAt = `${dateStr}T${selectedSlot}:00`;

            await createPublicBooking({
                serviceId: service.id,
                scheduledAt,
                guestName: formData.name,
                guestEmail: formData.email,
                guestPhone: formData.phone
            });

            setStep('confirmation');
        } catch (error) {
            toast.error('Booking failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!service) {
        return <div className="flex h-screen items-center justify-center">Service not found</div>;
    }

    if (step === 'confirmation') {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                            <CheckCircle2 className="h-6 w-6 text-green-600" />
                        </div>
                        <CardTitle>Booking Confirmed!</CardTitle>
                        <CardDescription>
                            We have sent a confirmation email to {formData.email}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-2 font-medium">{service.name}</p>
                        <p className="text-sm text-gray-500">
                            {format(selectedDate!, 'MMMM d, yyyy')} at {selectedSlot}
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="mx-auto max-w-3xl">
                <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
                    {/* Sidebar Service Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle>{service.name}</CardTitle>
                            <CardDescription>{service.durationMin} mins • ${service.price}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600">{service.description || 'No description provided.'}</p>
                        </CardContent>
                    </Card>

                    {/* Main Booking Flow */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select a Date & Time</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Date Picker */}
                            <div className="flex justify-center">
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                                    className="rounded-md border shadow-sm"
                                />
                            </div>

                            {/* Time Slots */}
                            {selectedDate && (
                                <div>
                                    <h3 className="mb-3 text-sm font-medium">Available Slots for {format(selectedDate, 'MMM d')}</h3>
                                    {availableSlots.length === 0 ? (
                                        <p className="text-sm text-gray-500">No slots available for this date.</p>
                                    ) : (
                                        <div className="grid grid-cols-3 gap-2">
                                            {availableSlots.map(slot => (
                                                <Button
                                                    key={slot}
                                                    variant={selectedSlot === slot ? 'default' : 'outline'}
                                                    onClick={() => setSelectedSlot(slot)}
                                                    size="sm"
                                                >
                                                    {slot}
                                                </Button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Guest Details Form (Show only when slot selected) */}
                            {selectedSlot && (
                                <div className="space-y-4 rounded-lg border p-4 bg-gray-50/50">
                                    <h3 className="font-medium">Your Details</h3>
                                    <div className="space-y-2">
                                        <Label>Name</Label>
                                        <Input 
                                            value={formData.name}
                                            onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email</Label>
                                        <Input 
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone (Optional)</Label>
                                        <Input 
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                                            placeholder="+1 555 000 0000"
                                        />
                                    </div>

                                    <Button 
                                        className="w-full" 
                                        onClick={handleBook}
                                        disabled={!formData.name || !formData.email || isSubmitting}
                                    >
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Confirm Booking
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
