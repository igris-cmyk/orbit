"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, MoreVertical, Clock, DollarSign } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock data
const initialServices = [
    { id: "1", name: "Standard Cleaning", duration: 60, price: 100 },
    { id: "2", name: "Deep Cleaning", duration: 120, price: 250 },
    { id: "3", name: "Move-in/Move-out", duration: 180, price: 350 },
];

export default function ServicesPage() {
    const [services, setServices] = useState(initialServices);
    const [isAdding, setIsAdding] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Services</h3>
                    <p className="text-sm text-text-muted">
                        Manage the services you offer to your customers.
                    </p>
                </div>
                <Button onClick={() => setIsAdding(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Service
                </Button>
            </div>

            <div className="grid gap-4">
                {services.map((service) => (
                    <div
                        key={service.id}
                        className="flex items-center justify-between p-4 rounded-xl glass border border-white/10 group hover:bg-white/[0.04] transition-colors"
                    >
                        <div className="space-y-1">
                            <h4 className="font-medium text-text-primary">{service.name}</h4>
                            <div className="flex items-center gap-4 text-xs text-text-muted">
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{service.duration} mins</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <DollarSign className="w-3.5 h-3.5" />
                                    <span>${service.price}</span>
                                </div>
                            </div>
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>Edit</DropdownMenuItem>
                                <DropdownMenuItem className="text-red-400">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                ))}

                {services.length === 0 && (
                    <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
                        <p className="text-text-muted">No services added yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
