'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getWorkspaceForContact, submitPublicContactForm } from '@/app/actions/public-contact';
import { toast } from 'sonner';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function PublicContactPage() {
    const params = useParams();
    const workspaceId = params?.workspaceId as string;

    const [workspace, setWorkspace] = useState<{ id: string; name: string; isActive: boolean } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    useEffect(() => {
        if (!workspaceId) return;
        getWorkspaceForContact(workspaceId)
            .then((w) => {
                setWorkspace(w || null);
                setIsLoading(false);
            })
            .catch(() => {
                toast.error('Page not found');
                setIsLoading(false);
            });
    }, [workspaceId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!workspaceId || !formData.name.trim()) {
            toast.error('Please enter your name.');
            return;
        }
        if (!formData.email?.trim() && !formData.phone?.trim()) {
            toast.error('Please provide either email or phone.');
            return;
        }
        setIsSubmitting(true);
        try {
            await submitPublicContactForm(workspaceId, {
                name: formData.name.trim(),
                email: formData.email?.trim() || undefined,
                phone: formData.phone?.trim() || undefined,
                message: formData.message.trim()
            });
            setSubmitted(true);
            toast.success('Message sent. We\'ll get back to you soon.');
        } catch (err: any) {
            toast.error(err?.message || 'Something went wrong.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!workspace) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">
                <p>This contact form is not available.</p>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] p-4">
                <Card className="w-full max-w-md glass border-white/10">
                    <CardHeader>
                        <div className="flex items-center gap-2 text-success">
                            <CheckCircle2 className="w-6 h-6" />
                            <CardTitle className="text-xl text-white">Message sent</CardTitle>
                        </div>
                        <CardDescription className="text-white/70">
                            Thanks for reaching out. {workspace.name} will get back to you soon.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] p-4">
            <Card className="w-full max-w-md glass border-white/10">
                <CardHeader>
                    <CardTitle className="text-xl text-white">Contact {workspace.name}</CardTitle>
                    <CardDescription className="text-white/70">
                        Send a message and we&apos;ll get back to you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="name" className="text-white/80">Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                                placeholder="Your name"
                                className="mt-1 bg-white/5 border-white/10 text-white"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="email" className="text-white/80">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                                placeholder="you@example.com"
                                className="mt-1 bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone" className="text-white/80">Phone</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                                placeholder="+1 555 000 0000"
                                className="mt-1 bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <div>
                            <Label htmlFor="message" className="text-white/80">Message</Label>
                            <textarea
                                id="message"
                                value={formData.message}
                                onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                                placeholder="How can we help?"
                                rows={4}
                                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-white/40 focus:border-primary/40 focus:outline-none"
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send message'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
