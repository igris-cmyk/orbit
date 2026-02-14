'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Calendar as CalendarIcon, Clock, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea'; // Assuming exists or use native
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { getServices, createService, updateService, deleteService } from '@/app/actions/services';
import { toast } from 'sonner';

export function ServicesSettings({ workspaceId }: { workspaceId: string }) {
    const [services, setServices] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);

    // Form State
    const [formData, setFormData] = useState<{
        name: string;
        description: string;
        durationMin: number;
        price: number;
        slug: string;
        availability: { days: number[], hours: { start: string, end: string } };
    }>({
        name: '',
        description: '',
        durationMin: 60,
        price: 0,
        slug: '',
        availability: { days: [1, 2, 3, 4, 5], hours: { start: '09:00', end: '17:00' } }
    });

    const fetchServices = async () => {
        try {
            const data = await getServices(workspaceId);
            setServices(data);
        } catch (error) {
            toast.error('Failed to load services');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (workspaceId) fetchServices();
    }, [workspaceId]);

    const handleSubmit = async () => {
        try {
            if (editingService) {
                await updateService(editingService.id, formData);
                toast.success('Service updated');
            } else {
                await createService({ ...formData, workspaceId });
                toast.success('Service created');
            }
            setIsDialogOpen(false);
            setEditingService(null);
            setFormData({ 
                name: '', 
                description: '', 
                durationMin: 60, 
                price: 0, 
                slug: '',
                availability: { days: [1, 2, 3, 4, 5], hours: { start: '09:00', end: '17:00' } }
            });
            fetchServices();
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    const handleEdit = (service: any) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            description: service.description || '',
            durationMin: service.durationMin,
            price: service.price,
            slug: service.slug || '',
            availability: (service.availability as any) || { days: [1, 2, 3, 4, 5], hours: { start: '09:00', end: '17:00' } }
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this service?')) return;
        try {
            await deleteService(id);
            toast.success('Service deleted');
            fetchServices();
        } catch (error) {
            toast.error('Failed to delete service');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Services</h3>
                    <p className="text-sm text-gray-500">Manage your service offerings and availability.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => { 
                            setEditingService(null); 
                            setFormData({ 
                                name: '', 
                                description: '', 
                                durationMin: 60, 
                                price: 0, 
                                slug: '',
                                availability: { days: [1, 2, 3, 4, 5], hours: { start: '09:00', end: '17:00' } }
                            }); 
                        }}>
                            <Plus className="mr-2 h-4 w-4" /> Add Service
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
                            <DialogDescription>
                                Configure the details for this service efficiently.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="slug">Slug (URL)</Label>
                                <Input
                                    id="slug"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    placeholder="e.g., standard-cleaning"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">Description</Label>
                                <Input
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            
                            {/* Availability Config */}
                            <div className="space-y-3 rounded-md border p-3 bg-gray-50/50">
                                <div className="flex items-center justify-between">
                                    <Label className="text-base">Availability</Label>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="startTime">Start Time</Label>
                                        <Input
                                            id="startTime"
                                            type="time"
                                            value={formData.availability?.hours?.start || '09:00'}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                availability: {
                                                    ...formData.availability,
                                                    hours: { ...formData.availability?.hours, start: e.target.value }
                                                }
                                            })}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="endTime">End Time</Label>
                                        <Input
                                            id="endTime"
                                            type="time"
                                            value={formData.availability?.hours?.end || '17:00'}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                availability: {
                                                    ...formData.availability,
                                                    hours: { ...formData.availability?.hours, end: e.target.value }
                                                }
                                            })}
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Working Days</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => {
                                            const isSelected = formData.availability?.days?.includes(index);
                                            return (
                                                <Button
                                                    key={day}
                                                    type="button"
                                                    variant={isSelected ? 'default' : 'outline'}
                                                    size="sm"
                                                    className={`h-8 w-8 p-0 ${isSelected ? 'bg-primary text-primary-foreground' : ''}`}
                                                    onClick={() => {
                                                        const currentDays = formData.availability?.days || [];
                                                        const newDays = isSelected
                                                            ? currentDays.filter((d: number) => d !== index)
                                                            : [...currentDays, index];
                                                        setFormData({
                                                            ...formData,
                                                            availability: { ...formData.availability, days: newDays.sort() }
                                                        });
                                                    }}
                                                >
                                                    {day[0]}
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="duration">Duration (min)</Label>
                                    <Input
                                        id="duration"
                                        type="number"
                                        value={formData.durationMin}
                                        onChange={(e) => setFormData({ ...formData, durationMin: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="price">Price ($)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSubmit}>Save Service</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {isLoading ? (
                    <p>Loading services...</p>
                ) : services.length === 0 ? (
                    <div className="col-span-full text-center py-10 border rounded-lg border-dashed">
                        <p className="text-gray-500">No services found. Create one to get started.</p>
                    </div>
                ) : (
                    services.map((service) => (
                        <div key={service.id} className="relative rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h4 className="font-semibold">{service.name}</h4>
                                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">{service.description}</p>
                                </div>
                                <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(service.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{service.durationMin} min</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4" />
                                    <span>{service.price}</span>
                                </div>
                            </div>
                            {service.slug && (
                                <div className="mt-4 pt-4 border-t">
                                    <a 
                                        href={`/book/service/${service.slug}`} 
                                        target="_blank" 
                                        className="text-xs text-primary hover:underline flex items-center gap-1"
                                    >
                                        View Booking Page
                                    </a>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
