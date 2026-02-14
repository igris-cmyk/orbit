'use server';

import { prisma } from '@/lib/prisma';
import { hash, compare } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const JWT_SECRET = process.env.SECRET_KEY || 'default-secret-key-for-dev-only-do-not-use-in-prod';
const key = new TextEncoder().encode(JWT_SECRET);

export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(key);
}

export async function decrypt(input: string): Promise<any> {
    const { payload } = await jwtVerify(input, key, {
        algorithms: ['HS256'],
    });
    return payload;
}

export async function signup(formData: any) {
    const { email, password, name } = formData;

    const hashedPassword = await hash(password, 10);

    // Note: User creation usually happens during onboarding in this app.
    // We will store the initial user data in a session or pass it to the onboarding step.
    // For now, let's create a session with the email and hashed password to be used during onboarding.
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const session = await encrypt({ email, hashedPassword, name, expires });

    (await cookies()).set('session', session, { expires, httpOnly: true });
}

export async function login(formData: any) {
    const { email, password } = formData;

    const user = await prisma.user.findUnique({
        where: { email },
        include: { workspace: true }
    });

    if (!user || !user.passwordHash) {
        throw new Error('Invalid email or password');
    }

    const isPasswordCorrect = await compare(password, user.passwordHash);

    if (!isPasswordCorrect) {
        throw new Error('Invalid email or password');
    }

    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const session = await encrypt({ userId: user.id, workspaceId: user.workspaceId, role: user.role, expires });

    (await cookies()).set('session', session, { expires, httpOnly: true });
}

export async function logout() {
    (await cookies()).delete('session');
    redirect('/');
}

export async function getSession() {
    const session = (await cookies()).get('session')?.value;
    if (!session) return null;
    return await decrypt(session);
}
