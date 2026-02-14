import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            businessName,
            industry,
            email,
            phone,
            services,      // Expecting array of { name, duration, price }
            inventoryRef   // Optional initial inventory
        } = body;

        // Basic validation
        if (!businessName || !email) {
            return NextResponse.json(
                { error: 'Business Name and Email are required' },
                { status: 400 }
            );
        }

        // 1. Core Transaction (Critical Path)
        // Create Workspace, User, and StaffMember linkage
        const coreResult = await prisma.$transaction(async (tx) => {
            const workspace = await tx.workspace.create({
                data: {
                    name: businessName,
                    industry: industry || 'General',
                }
            });

            const { getSession } = await import('@/app/actions/auth');
            const session = await getSession();
            
            const user = await tx.user.upsert({
                where: { email: session?.email || email },
                update: {
                    workspaceId: workspace.id,
                    role: 'owner',
                    // Only update name if not set? Or overwrite? 
                    // Let's overwrite to ensure profile is current
                    name: session?.name || 'Owner',
                },
                create: {
                    name: session?.name || 'Owner', 
                    email: session?.email || email,
                    passwordHash: session?.hashedPassword || null,
                    role: 'owner',
                    workspaceId: workspace.id
                }
            });

            await tx.staffMember.create({
                data: {
                    workspaceId: workspace.id,
                    userId: user.id,
                    role: 'Admin'
                }
            });

            return { workspace, user };
        }, {
            maxWait: 5000, // 5s max wait for connection
            timeout: 10000 // 10s max execution
        });

        const { workspace, user } = coreResult;

        // 2. Secondary Setup (Can be independent or concurrent)
        // Create default services, inventory, and alerts WITHOUT blocking the main response immediately if unnecessary, 
        // but for safety we await them or run them in parallel.
        try {
            // Create Services
            const servicesToCreate = services && services.length > 0 ? services : [
                { name: 'General Consultation', durationMin: 30, price: 0 }
            ];

            const servicePromises = prisma.service.createMany({
                data: servicesToCreate.map((s: any) => ({
                    workspaceId: workspace.id,
                    name: s.name,
                    durationMin: parseInt(s.durationMin) || 30,
                    price: parseFloat(s.price) || 0
                }))
            });

            // Inventory
            let inventoryPromise = Promise.resolve();
            if (inventoryRef) {
                inventoryPromise = prisma.inventoryItem.create({
                    data: {
                        workspaceId: workspace.id,
                        name: inventoryRef.name || 'Sample Item',
                        currentStock: parseInt(inventoryRef.stock) || 0,
                        minThreshold: 10,
                        unit: 'units'
                    }
                }) as any;
            }

            // Alert
            const alertPromise = prisma.alert.create({
                data: {
                    workspaceId: workspace.id,
                    type: 'system',
                    severity: 'info',
                    title: 'Welcome to Orbit! 🚀',
                    description: 'We\'re excited to have you here. Explore your dashboard and start managing your business with ease.',
                    isRead: false
                }
            });

            await Promise.all([servicePromises, inventoryPromise, alertPromise]);

            // Update session
            const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
            const { encrypt } = await import('@/app/actions/auth');
            const newSession = await encrypt({ 
                userId: user.id, 
                workspaceId: workspace.id, 
                role: user.role, 
                name: user.name, 
                email: user.email,
                expires 
            });
            const { cookies } = await import('next/headers');
            (await cookies()).set('session', newSession, { expires, httpOnly: true });

            // Send Welcome Email
            const { sendWelcomeEmail } = await import('@/lib/email');
            sendWelcomeEmail(user.email, user.name, workspace.name).catch(console.error);

            return NextResponse.json({ workspaceId: workspace.id, userId: user.id });

        } catch (setupError) {
             console.error('Non-critical setup error:', setupError);
             // Return success anyway as the workspace was created
             return NextResponse.json({ workspaceId: workspace.id, userId: user.id });
        }

        return NextResponse.json({ workspaceId: workspace.id, userId: user.id });

    } catch (error) {
        console.error('Error creating workspace:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
