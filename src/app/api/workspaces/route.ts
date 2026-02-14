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

        // Transaction: Create Workspace -> Service -> User -> Staff
        const result = await prisma.$transaction(async (tx) => {
            // 1. Create Workspace
            const workspace = await tx.workspace.create({
                data: {
                    name: businessName,
                    industry: industry || 'General',
                }
            });

            // 2. Create User (Owner)
            // Get user info from session if available (set during signup)
            const { getSession, encrypt } = await import('@/app/actions/auth');
            const session = await getSession();
            
            const user = await tx.user.create({
                data: {
                    name: session?.name || 'Owner', 
                    email: session?.email || email,
                    passwordHash: session?.hashedPassword || null,
                    role: 'owner',
                    workspaceId: workspace.id
                }
            });

            // 3. Create Default Services
            const servicesToCreate = services && services.length > 0 ? services : [
                { name: 'General Consultation', durationMin: 30, price: 0 }
            ];

            await tx.service.createMany({
                data: servicesToCreate.map((s: any) => ({
                    workspaceId: workspace.id,
                    name: s.name,
                    durationMin: parseInt(s.durationMin) || 30,
                    price: parseFloat(s.price) || 0
                }))
            });

            // 4. Create Staff Member linkage
            await tx.staffMember.create({
                data: {
                    workspaceId: workspace.id,
                    userId: user.id,
                    role: 'Admin'
                }
            });

            // 5. (Optional) Create Default Inventory from ref
            if (inventoryRef) {
                await tx.inventoryItem.create({
                    data: {
                        workspaceId: workspace.id,
                        name: inventoryRef.name || 'Sample Item',
                        currentStock: parseInt(inventoryRef.stock) || 0,
                        minThreshold: 10,
                        unit: 'units'
                    }
                });
            }

            // 6. Create initial Welcome Alert
            await tx.alert.create({
                data: {
                    workspaceId: workspace.id,
                    type: 'system',
                    severity: 'info',
                    title: 'Welcome to Orbit! 🚀',
                    description: 'We\'re excited to have you here. Explore your dashboard and start managing your business with ease.',
                    isRead: false
                }
            });

            // Update session with real user/workspace IDs
            const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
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

            // Post-transactional: Send Welcome Email
            const { sendWelcomeEmail } = await import('@/lib/email');
            sendWelcomeEmail(user.email, user.name, workspace.name).catch(console.error);

            return { workspaceId: workspace.id, userId: user.id };
        });

        return NextResponse.json(result);

    } catch (error) {
        console.error('Error creating workspace:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
