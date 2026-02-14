"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MoreVertical, Mail, User, Shield, Calendar, MessageSquare, FileText, Package, Loader2, CheckCircle2, Clock, X, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIntelligence } from "@/context/intelligence-context";
import { demoStaffMembers, demoPendingInvites } from "@/lib/mock-data";
import type { DemoStaffMember, DemoInvite } from "@/lib/mock-data";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

interface StaffMemberData {
    id: string;
    userId: string;
    name: string;
    email: string;
    role: string;
    staffRole: string;
    permissions: {
        inbox: boolean;
        bookings: boolean;
        forms: boolean;
        inventory: boolean;
    };
    avatar: string | null;
    hasPassword: boolean;
    status: string;
}

interface InviteData {
    id: string;
    email: string;
    name: string;
    permissions: {
        inbox: boolean;
        bookings: boolean;
        forms: boolean;
        inventory: boolean;
    };
    expiresAt: string;
    createdAt: string;
}

const permissionItems = [
    { key: 'inbox', label: 'Inbox', description: 'Reply to customer messages', icon: MessageSquare },
    { key: 'bookings', label: 'Bookings', description: 'Manage appointments & bookings', icon: Calendar },
    { key: 'forms', label: 'Forms', description: 'Track form completion', icon: FileText },
    { key: 'inventory', label: 'Inventory', description: 'View inventory status', icon: Package },
];

export default function SettingsStaffPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        }>
            <SettingsStaffContent />
        </Suspense>
    );
}

function SettingsStaffContent() {
    const searchParams = useSearchParams();
    const [staff, setStaff] = useState<StaffMemberData[]>([]);
    const [invites, setInvites] = useState<InviteData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isInviting, setIsInviting] = useState(false);
    
    useEffect(() => {
        if (searchParams.get('new') === 'staff') {
            setIsInviting(true);
            setInviteResult(null);
            setError(null);
        }
    }, [searchParams]);

    const [isSending, setIsSending] = useState(false);
    const [inviteResult, setInviteResult] = useState<{ inviteUrl?: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Invite form state
    const [inviteName, setInviteName] = useState("");
    const [inviteEmail, setInviteEmail] = useState("");
    const [invitePermissions, setInvitePermissions] = useState({
        inbox: true,
        bookings: true,
        forms: true,
        inventory: false,
    });

    useEffect(() => {
        loadStaff();
    }, []);

    const { isDemoMode } = useIntelligence();

    async function loadStaff() {
        try {
            if (isDemoMode) {
                setStaff(demoStaffMembers as any);
                setInvites(demoPendingInvites as any);
            } else {
                const { getStaffWithInvites } = await import("@/app/actions/staff-management");
                const data = await getStaffWithInvites();
                setStaff(data.staff as StaffMemberData[]);
                setInvites(data.invites as InviteData[]);
            }
        } catch (err) {
            console.error("Failed to load staff:", err);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleInvite() {
        if (!inviteName.trim() || !inviteEmail.trim()) {
            setError("Name and email are required");
            return;
        }

        setIsSending(true);
        setError(null);

        try {
            if (isDemoMode) {
                // Simulate in demo mode
                await new Promise(r => setTimeout(r, 1000));
                setInviteResult({ inviteUrl: `http://localhost:3000/invite/demo-token-${Date.now()}` });
                setStaff(prev => [...prev, {
                    id: `ds-new-${Date.now()}`, userId: `du-new-${Date.now()}`,
                    name: inviteName, email: inviteEmail, role: 'staff', staffRole: 'Staff',
                    permissions: invitePermissions, avatar: null, hasPassword: false, status: 'invited'
                }]);
            } else {
                const { inviteStaff } = await import("@/app/actions/staff-management");
                const result = await inviteStaff({
                    name: inviteName,
                    email: inviteEmail,
                    permissions: invitePermissions,
                });
                setInviteResult(result);
                await loadStaff();
            }
            setInviteName("");
            setInviteEmail("");
            setInvitePermissions({ inbox: true, bookings: true, forms: true, inventory: false });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to send invitation");
        } finally {
            setIsSending(false);
        }
    }

    async function handleRemove(staffMemberId: string) {
        if (!confirm("Are you sure you want to remove this staff member?")) return;

        try {
            const { removeStaffMember } = await import("@/app/actions/staff-management");
            await removeStaffMember(staffMemberId);
            await loadStaff();
        } catch (err) {
            alert(err instanceof Error ? err.message : "Failed to remove staff member");
        }
    }

    function togglePermission(key: string) {
        setInvitePermissions(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-text-primary">Team Members</h3>
                    <p className="text-sm text-text-muted mt-0.5">
                        Manage who has access to your workspace and their permissions.
                    </p>
                </div>
            </div>

            {/* Invite Dialog */}
            <AnimatePresence>
                {isInviting && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="glass rounded-2xl p-6 border border-white/[0.08]">
                            <div className="flex items-center justify-between mb-6">
                                <h4 className="text-base font-semibold text-text-primary">Invite Team Member</h4>
                                <button onClick={() => setIsInviting(false)} className="text-text-muted hover:text-text-primary">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {inviteResult?.inviteUrl ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-success/10 border border-success/20">
                                        <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-medium text-text-primary">Invitation sent successfully!</p>
                                            <p className="text-xs text-text-muted mt-1">The invite link has also been logged to the server console.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            readOnly
                                            value={inviteResult.inviteUrl}
                                            className="flex-1 glass rounded-xl px-4 py-2.5 text-xs text-text-secondary border border-white/[0.06] font-mono"
                                        />
                                        <button
                                            onClick={() => { navigator.clipboard.writeText(inviteResult.inviteUrl || ''); }}
                                            className="p-2.5 glass rounded-xl border border-white/[0.06] hover:bg-white/[0.04] transition-colors"
                                        >
                                            <Copy className="w-4 h-4 text-text-muted" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => { setIsInviting(false); setInviteResult(null); }}
                                        className="text-sm text-primary-light hover:underline"
                                    >
                                        Done
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {error && (
                                        <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-error text-sm">
                                            {error}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Name</label>
                                            <input
                                                value={inviteName}
                                                onChange={(e) => setInviteName(e.target.value)}
                                                placeholder="Staff member name"
                                                className="w-full glass rounded-xl px-4 py-2.5 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors placeholder:text-text-muted"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
                                            <input
                                                type="email"
                                                value={inviteEmail}
                                                onChange={(e) => setInviteEmail(e.target.value)}
                                                placeholder="colleague@example.com"
                                                className="w-full glass rounded-xl px-4 py-2.5 text-sm text-text-primary border border-white/[0.06] focus:border-primary/40 focus:outline-none transition-colors placeholder:text-text-muted"
                                            />
                                        </div>
                                    </div>

                                    {/* Permissions */}
                                    <div>
                                        <label className="block text-sm font-medium text-text-secondary mb-3">Permissions</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {permissionItems.map(perm => {
                                                const isOn = invitePermissions[perm.key as keyof typeof invitePermissions];
                                                const Icon = perm.icon;
                                                return (
                                                    <button
                                                        key={perm.key}
                                                        onClick={() => togglePermission(perm.key)}
                                                        className={cn(
                                                            "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                                                            isOn
                                                                ? "border-primary/30 bg-primary/5"
                                                                : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "w-8 h-8 rounded-lg flex items-center justify-center",
                                                            isOn ? "bg-primary/20 text-primary-light" : "bg-white/[0.04] text-text-muted"
                                                        )}>
                                                            <Icon className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <p className={cn("text-sm font-medium", isOn ? "text-text-primary" : "text-text-muted")}>{perm.label}</p>
                                                            <p className="text-[11px] text-text-muted">{perm.description}</p>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setIsInviting(false)}
                                            className="px-4 py-2.5 rounded-xl glass border border-white/[0.06] text-sm font-medium text-text-secondary hover:text-text-primary transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleInvite}
                                            disabled={isSending}
                                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white text-sm font-medium hover:opacity-90 transition-all shadow-glow"
                                        >
                                            {isSending ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Mail className="w-4 h-4" />
                                            )}
                                            Send Invitation
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Pending Invites */}
            {invites.length > 0 && (
                <div>
                    <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" />
                        Pending Invitations ({invites.length})
                    </h4>
                    <div className="grid gap-3">
                        {invites.map((invite) => (
                            <div
                                key={invite.id}
                                className="flex items-center justify-between p-4 rounded-xl glass border border-dashed border-white/[0.08] hover:bg-white/[0.02] transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-text-primary">{invite.name}</h4>
                                        <p className="text-xs text-text-muted">{invite.email}</p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-amber-500/10 text-amber-400">
                                    Pending
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Active Staff */}
            <div>
                <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5" />
                    Active Members ({staff.length})
                </h4>
                <div className="grid gap-3">
                    {staff.map((member, i) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex items-center justify-between p-4 rounded-xl glass border border-white/[0.08] group hover:bg-white/[0.04] transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center">
                                        <span className="text-sm font-bold text-primary-light">
                                            {member.name.split(' ').map(n => n[0]).join('')}
                                        </span>
                                    </div>
                                    <div className={cn(
                                        'absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#0a0a0f]',
                                        member.status === 'active' ? 'bg-success' : 'bg-amber-500'
                                    )} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h4 className="text-sm font-medium text-text-primary">{member.name}</h4>
                                        <span className={cn(
                                            "text-[10px] font-medium px-1.5 py-0.5 rounded-md",
                                            member.role === 'owner'
                                                ? "bg-primary/10 text-primary-light"
                                                : "bg-white/[0.06] text-text-muted"
                                        )}>
                                            {member.role === 'owner' ? 'Owner' : 'Staff'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-0.5">
                                        <span className="text-xs text-text-muted">{member.email}</span>
                                        <div className="flex items-center gap-1">
                                            {member.permissions?.inbox && <MessageSquare className="w-3 h-3 text-text-muted" />}
                                            {member.permissions?.bookings && <Calendar className="w-3 h-3 text-text-muted" />}
                                            {member.permissions?.forms && <FileText className="w-3 h-3 text-text-muted" />}
                                            {member.permissions?.inventory && <Package className="w-3 h-3 text-text-muted" />}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {member.role !== 'owner' && (
                                <button
                                    onClick={() => handleRemove(member.id)}
                                    className="text-[10px] font-medium text-error/60 hover:text-error px-2 py-1 rounded-lg hover:bg-error/10 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    Remove
                                </button>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>

            {staff.length === 0 && invites.length === 0 && (
                <div className="glass rounded-2xl p-12 text-center">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <User className="w-6 h-6 text-primary-light" />
                    </div>
                    <h4 className="text-sm font-medium text-text-primary mb-1">No team members yet</h4>
                    <p className="text-xs text-text-muted">Invite your first staff member to get started.</p>
                </div>
            )}
        </div>
    );
}
