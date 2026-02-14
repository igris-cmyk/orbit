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
            // Note: In a real app, we'd handle auth provider ID here (e.g. Clerk/Supabase Auth ID)
            // For hackathon/demo, we just create a record.
            const user = await tx.user.create({
                data: {
                    name: 'Owner', // Default name, can be updated later
                    email: email,
                    role: 'owner',
                    workspaceId: workspace.id
                }
            });

            // 3. Create Default Services
            // If services provided in body, use them. Otherwise default.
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
