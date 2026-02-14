'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/app/actions/auth';
import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';

interface StaffPermissions {
    inbox: boolean;
    bookings: boolean;
    forms: boolean;
    inventory: boolean;
}

const DEFAULT_PERMISSIONS: StaffPermissions = {
    inbox: true,
    bookings: true,
    forms: true,
    inventory: false,
};

export async function inviteStaff(data: {
    name: string;
    email: string;
    permissions?: Partial<StaffPermissions>;
}) {
    const session = await getSession();
    if (!session?.workspaceId || session?.role !== 'owner') {
        throw new Error('Unauthorized: Only owners can invite staff');
    }

    const { name, email, permissions } = data;
    const finalPermissions = { ...DEFAULT_PERMISSIONS, ...permissions };

    // Check if user with this email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new Error('A user with this email already exists');
    }

    // Check for existing pending invite
    const existingInvite = await (prisma as any).staffInvite.findFirst({
        where: {
            email,
            workspaceId: session.workspaceId,
            acceptedAt: null,
        },
    });
    if (existingInvite) {
        throw new Error('An invitation has already been sent to this email');
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const result = await prisma.$transaction(async (tx) => {
        // 1. Create User with role=staff, no password yet
        const user = await tx.user.create({
            data: {
                name,
                email,
                role: 'staff',
                workspaceId: session.workspaceId,
                passwordHash: null,
            },
        });

        // 2. Create StaffMember linkage
        await tx.staffMember.create({
            data: {
                workspaceId: session.workspaceId,
                userId: user.id,
                role: 'Staff',
                permissions: finalPermissions as any,
            } as any,
        });

        // 3. Create StaffInvite
        const invite = await (tx as any).staffInvite.create({
            data: {
                workspaceId: session.workspaceId,
                email,
                name,
                token,
                permissions: finalPermissions as any,
                expiresAt,
            },
        });

        return { userId: user.id, inviteId: invite.id, token };
    });

    // 4. Send invitation email
    const workspace = await prisma.workspace.findUnique({
        where: { id: session.workspaceId },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const inviteUrl = `${baseUrl}/invite/${result.token}`;

    const { sendStaffInviteEmail } = await import('@/lib/email');
    await sendStaffInviteEmail(email, name, workspace?.name || 'Orbit', inviteUrl).catch(
        console.error
    );

    // 5. Log activity
    await prisma.activityEvent.create({
        data: {
            workspaceId: session.workspaceId,
            eventType: 'staff_invited',
            description: `${name} was invited to join as staff`,
            entityType: 'staff',
            entityId: result.userId,
        },
    });

    revalidatePath('/settings');
    revalidatePath('/staff');

    return { success: true, inviteUrl };
}

export async function acceptInvite(token: string, password: string) {
    const invite = await (prisma as any).staffInvite.findUnique({
        where: { token },
        include: { workspace: true },
    });

    if (!invite) {
        throw new Error('Invalid invitation link');
    }

    if (invite.acceptedAt) {
        throw new Error('This invitation has already been used');
    }

    if (new Date() > invite.expiresAt) {
        throw new Error('This invitation has expired');
    }

    const { hash } = await import('bcryptjs');
    const hashedPassword = await hash(password, 10);

    // Update user password and mark invite as accepted
    await prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { email: invite.email } });
        if (!user) throw new Error('User not found');

        await tx.user.update({
            where: { id: user.id },
            data: { passwordHash: hashedPassword },
        });

        await (tx as any).staffInvite.update({
            where: { id: invite.id },
            data: { acceptedAt: new Date() },
        });
    });

    // Create session for the new staff member
    const user = await prisma.user.findUnique({
        where: { email: invite.email },
        include: { staffMembers: true },
    });

    if (!user) throw new Error('User not found after update');

    const { encrypt } = await import('@/app/actions/auth');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const sessionToken = await encrypt({
        userId: user.id,
        workspaceId: user.workspaceId,
        role: user.role,
        name: user.name,
        email: user.email,
        permissions: (user.staffMembers[0] as any)?.permissions || null,
        expires,
    });

    const { cookies } = await import('next/headers');
    (await cookies()).set('session', sessionToken, { expires, httpOnly: true });

    return { success: true, role: user.role };
}

export async function getStaffWithInvites(workspaceId?: string) {
    const session = await getSession();
    const wsId = workspaceId || session?.workspaceId;

    if (!wsId) {
        return { staff: [], invites: [] };
    }

    const [staffMembers, pendingInvites] = await Promise.all([
        prisma.staffMember.findMany({
            where: { workspaceId: wsId },
            include: { user: true },
        }),
        (prisma as any).staffInvite.findMany({
            where: { workspaceId: wsId, acceptedAt: null },
            orderBy: { createdAt: 'desc' },
        }),
    ]);

    const staff = staffMembers.map((s) => ({
        id: s.id,
        userId: s.userId,
        name: s.user.name,
        email: s.user.email,
        role: s.user.role,
        staffRole: s.role || 'Staff',
        permissions: ((s as any).permissions as StaffPermissions) || DEFAULT_PERMISSIONS,
        avatar: s.user.avatarUrl,
        hasPassword: !!(s.user as any).passwordHash,
        status: (s.user as any).passwordHash ? 'active' : 'invited',
    }));

    const invites = pendingInvites.map((i: any) => ({
        id: i.id,
        email: i.email,
        name: i.name,
        permissions: ((i as any).permissions as StaffPermissions) || DEFAULT_PERMISSIONS,
        expiresAt: i.expiresAt.toISOString(),
        createdAt: i.createdAt.toISOString(),
    }));

    return { staff, invites };
}

export async function removeStaffMember(staffMemberId: string) {
    const session = await getSession();
    if (!session?.workspaceId || session?.role !== 'owner') {
        throw new Error('Unauthorized: Only owners can remove staff');
    }

    const staffMember = await prisma.staffMember.findUnique({
        where: { id: staffMemberId },
        include: { user: true },
    });

    if (!staffMember) throw new Error('Staff member not found');
    if (staffMember.user.role === 'owner') throw new Error('Cannot remove the owner');

    await prisma.$transaction(async (tx) => {
        await tx.staffMember.delete({ where: { id: staffMemberId } });
        await tx.user.delete({ where: { id: staffMember.userId } });
    });

    revalidatePath('/settings');
    revalidatePath('/staff');

    return { success: true };
}

export async function updateStaffPermissions(
    staffMemberId: string,
    permissions: Partial<StaffPermissions>
) {
    const session = await getSession();
    if (!session?.workspaceId || session?.role !== 'owner') {
        throw new Error('Unauthorized');
    }

    const current = await prisma.staffMember.findUnique({
        where: { id: staffMemberId },
    });

    const currentPerms = ((current as any)?.permissions as StaffPermissions) || DEFAULT_PERMISSIONS;
    const newPerms = { ...currentPerms, ...permissions };

    await prisma.staffMember.update({
        where: { id: staffMemberId },
        data: { permissions: newPerms as any } as any,
    });

    revalidatePath('/settings');
    return { success: true };
}
